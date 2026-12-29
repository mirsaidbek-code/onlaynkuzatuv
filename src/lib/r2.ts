import { createHash, createHmac } from "node:crypto";

const r2AccountId = process.env.R2_ACCOUNT_ID ?? "";
const r2AccessKeyId = process.env.R2_ACCESS_KEY_ID ?? "";
const r2SecretAccessKey = process.env.R2_SECRET_ACCESS_KEY ?? "";
const r2BucketName = process.env.R2_BUCKET_NAME ?? "";

function isConfiguredValue(val: string): boolean {
  return Boolean(val && !val.includes("your-"));
}

export function isR2Configured(): boolean {
  return (
    isConfiguredValue(r2AccountId) &&
    isConfiguredValue(r2AccessKeyId) &&
    isConfiguredValue(r2SecretAccessKey) &&
    Boolean(r2BucketName.trim())
  );
}

export function yozuvKalitiYarat(xonaKod: string, kengaytma = "webm"): string {
  const tozaKod = xonaKod
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "");
  const vaqt = new Date().toISOString().replace(/[:.]/g, "-");
  const tasodif = Math.random().toString(36).slice(2, 8);
  const tozaKengaytma =
    kengaytma.replace(/[^a-z0-9]/gi, "").toLowerCase() || "webm";
  return `yozuvlar/${tozaKod || "xona"}/${vaqt}-${tasodif}.${tozaKengaytma}`;
}

function rfc3986Encode(str: string): string {
  return encodeURIComponent(str).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function encodeObjectPath(path: string): string {
  return path
    .split("/")
    .map((segment) => rfc3986Encode(segment))
    .join("/");
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return createHmac("sha256", key).update(data, "utf8").digest();
}

function sha256Hex(data: string): string {
  return createHash("sha256").update(data, "utf8").digest("hex");
}

/**
 * Cloudflare R2 uchun S3-mos AWS Signature Version 4 presigned URL yaratadi.
 */
function createR2PresignedUrl(params: {
  method: "GET" | "PUT" | "DELETE";
  faylKaliti: string;
  muddatSoniya: number;
  extraQuery?: Record<string, string>;
}): string {
  const host = `${r2AccountId}.r2.cloudflarestorage.com`;
  const region = "auto";
  const service = "s3";

  const now = new Date();
  const iso = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const amzDate = iso; // YYYYMMDDTHHMMSSZ
  const dateStamp = iso.slice(0, 8); // YYYYMMDD

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const canonicalUri = `/${encodeObjectPath(r2BucketName)}/${encodeObjectPath(
    params.faylKaliti
  )}`;

  const queryEntries: Record<string, string> = {
    ...(params.extraQuery ?? {}),
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${r2AccessKeyId}/${credentialScope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(Math.max(60, Math.min(604800, params.muddatSoniya))),
    "X-Amz-SignedHeaders": "host",
  };

  const canonicalQueryString = Object.keys(queryEntries)
    .sort()
    .map((k) => `${rfc3986Encode(k)}=${rfc3986Encode(queryEntries[k])}`)
    .join("&");

  const canonicalHeaders = `host:${host}\n`;
  const signedHeaders = "host";
  const payloadHash = "UNSIGNED-PAYLOAD";

  const canonicalRequest = [
    params.method,
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${r2SecretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = hmacSha256(kSigning, stringToSign).toString("hex");

  return `https://${host}${canonicalUri}?${canonicalQueryString}&X-Amz-Signature=${signature}`;
}

export async function yuklashHavolasiYarat(params: {
  faylKaliti: string;
  contentType: string;
  muddatSoniya?: number;
}): Promise<string> {
  return createR2PresignedUrl({
    method: "PUT",
    faylKaliti: params.faylKaliti,
    muddatSoniya: params.muddatSoniya ?? 900,
  });
}

export async function yuklabOlishHavolasiYarat(params: {
  faylKaliti: string;
  faylNomi: string;
  muddatSoniya?: number;
}): Promise<string> {
  const xavfsizNom = params.faylNomi.replace(/["\\\r\n]/g, "_");
  return createR2PresignedUrl({
    method: "GET",
    faylKaliti: params.faylKaliti,
    muddatSoniya: params.muddatSoniya ?? 300,
    extraQuery: {
      "response-content-disposition": `attachment; filename="${xavfsizNom}"`,
    },
  });
}

export async function faylOchirish(faylKaliti: string): Promise<{
  ochirildi: boolean;
  status: number;
  xato?: string;
}> {
  if (!isR2Configured()) {
    return {
      ochirildi: false,
      status: 0,
      xato: "Cloudflare R2 sozlanmagan.",
    };
  }

  try {
    const url = createR2PresignedUrl({
      method: "DELETE",
      faylKaliti,
      muddatSoniya: 120,
    });
    const res = await fetch(url, { method: "DELETE" });
    // 200, 204 (o'chirildi) va 404 (allaqachon yo'q) muvaffaqiyatli hisoblanadi
    if (res.ok || res.status === 404) {
      return { ochirildi: true, status: res.status };
    }
    const matn = await res.text().catch(() => "");
    return {
      ochirildi: false,
      status: res.status,
      xato: `R2 o'chirish xatosi (${res.status}): ${matn.slice(0, 200)}`,
    };
  } catch (err) {
    return {
      ochirildi: false,
      status: 0,
      xato: err instanceof Error ? err.message : "R2 ulanish xatosi",
    };
  }
}
