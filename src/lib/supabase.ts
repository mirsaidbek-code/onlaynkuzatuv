import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  Xona,
  XonaHolat,
  XonaTuri,
  Yozuv,
  YozuvXonaBilan,
} from "./types";
import { xonaKodiYarat } from "./utils";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const YOZUV_SAQLASH_KUNLARI = 30;

function isRealValue(val: string): boolean {
  return Boolean(
    val &&
      !val.includes("your-project") &&
      !val.includes("your-supabase") &&
      val.startsWith("http")
  );
}

export function isSupabaseConfigured(): boolean {
  return (
    isRealValue(supabaseUrl) &&
    Boolean(supabaseAnonKey && !supabaseAnonKey.includes("your-supabase"))
  );
}

let serverClient: SupabaseClient | null = null;

export function getSupabaseServerClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!serverClient) {
    const key =
      supabaseServiceKey && !supabaseServiceKey.includes("your-supabase")
        ? supabaseServiceKey
        : supabaseAnonKey;
    serverClient = createClient(supabaseUrl, key, {
      auth: { persistSession: false },
    });
  }
  return serverClient;
}

/**
 * 4 ta sinov xonasi va sinov yozuvlari (Supabase ulanmagan holatda ham
 * lokal sinov uchun zaxira ro'yxat; Supabase ulanganda bazadan o'qiladi).
 */
const globalForSeed = globalThis as unknown as {
  __sinovXonalar?: Xona[];
  __sinovYozuvlar?: YozuvXonaBilan[];
};

function getSinovXonalar(): Xona[] {
  if (!globalForSeed.__sinovXonalar) {
    globalForSeed.__sinovXonalar = [
      {
        id: "seed-1",
        nomi: "Matematika — 9-sinf guruhi",
        turi: "dars",
        kod: "mat-901a",
        holat: "faol",
        yaratilgan_vaqt: "2026-12-26T09:00:00.000Z",
      },
      {
        id: "seed-2",
        nomi: "Ingliz tili — IELTS Writing imtihoni",
        turi: "imtihon",
        kod: "iel-204b",
        holat: "kutilmoqda",
        yaratilgan_vaqt: "2026-12-26T10:30:00.000Z",
      },
      {
        id: "seed-3",
        nomi: "Fizika — Mexanika bo'yicha nazorat ishi",
        turi: "imtihon",
        kod: "fiz-318c",
        holat: "kutilmoqda",
        yaratilgan_vaqt: "2026-12-26T12:00:00.000Z",
      },
      {
        id: "seed-4",
        nomi: "Frontend asoslari — 4-guruh amaliyot",
        turi: "dars",
        kod: "frt-412d",
        holat: "yozuv_tayyor",
        yaratilgan_vaqt: "2026-12-25T15:00:00.000Z",
        yakunlangan_vaqt: "2026-12-25T16:15:00.000Z",
      },
    ];
  }
  return globalForSeed.__sinovXonalar;
}

function getSinovYozuvlar(): YozuvXonaBilan[] {
  if (!globalForSeed.__sinovYozuvlar) {
    const yaratilgan = new Date("2026-12-25T16:15:00.000Z");
    const muddat = new Date(
      yaratilgan.getTime() + YOZUV_SAQLASH_KUNLARI * 24 * 60 * 60 * 1000
    );
    globalForSeed.__sinovYozuvlar = [
      {
        id: "seed-yozuv-1",
        xona_id: "seed-4",
        xona_nomi: "Frontend asoslari — 4-guruh amaliyot",
        xona_kodi: "frt-412d",
        xona_turi: "dars",
        fayl_kaliti: "yozuvlar/frt-412d/sinov-yozuv.webm",
        fayl_nomi: "frt-412d-dars-yozuvi.webm",
        hajm_bayt: 48_250_000,
        davomiylik_soniya: 4500,
        mime_turi: "video/webm",
        holat: "tayyor",
        hodisalar_soni: 2,
        yaratilgan_vaqt: yaratilgan.toISOString(),
        muddati_tugash_vaqti: muddat.toISOString(),
      },
    ];
  }
  return globalForSeed.__sinovYozuvlar;
}

export async function xonalarRoyxatiniOlish(): Promise<{
  xonalar: Xona[];
  manba: "supabase" | "sinov";
}> {
  const client = getSupabaseServerClient();
  if (client) {
    const { data, error } = await client
      .from("xonalar")
      .select("id, nomi, turi, kod, holat, yaratilgan_vaqt")
      .order("yaratilgan_vaqt", { ascending: false });

    if (!error && data) {
      return { xonalar: data as Xona[], manba: "supabase" };
    }
    console.error("Supabase xonalarni olishda xato:", error?.message);
  }
  return { xonalar: [...getSinovXonalar()], manba: "sinov" };
}

export async function xonaniKodBoyichaOlish(kod: string): Promise<Xona | null> {
  const tozaKod = kod.trim().toLowerCase();
  const client = getSupabaseServerClient();
  if (client) {
    const { data, error } = await client
      .from("xonalar")
      .select("id, nomi, turi, kod, holat, yaratilgan_vaqt")
      .eq("kod", tozaKod)
      .maybeSingle();

    if (!error && data) {
      return data as Xona;
    }
  }
  return getSinovXonalar().find((x) => x.kod.toLowerCase() === tozaKod) ?? null;
}

export async function yangiXonaYaratish(
  nomi: string,
  turi: XonaTuri
): Promise<{ xona: Xona; manba: "supabase" | "sinov" }> {
  const kod = xonaKodiYarat();
  const client = getSupabaseServerClient();

  if (client) {
    const { data, error } = await client
      .from("xonalar")
      .insert({
        nomi: nomi.trim(),
        turi,
        kod,
        holat: "kutilmoqda",
      })
      .select("id, nomi, turi, kod, holat, yaratilgan_vaqt")
      .single();

    if (!error && data) {
      return { xona: data as Xona, manba: "supabase" };
    }
    console.error("Supabase xona yaratishda xato:", error?.message);
  }

  const yangi: Xona = {
    id: `local-${Date.now()}`,
    nomi: nomi.trim(),
    turi,
    kod,
    holat: "kutilmoqda",
    yaratilgan_vaqt: new Date().toISOString(),
  };
  getSinovXonalar().unshift(yangi);
  return { xona: yangi, manba: "sinov" };
}

export async function xonaHolatiniYangilash(
  xonaId: string,
  holat: XonaHolat
): Promise<void> {
  const client = getSupabaseServerClient();
  if (client) {
    const yangilanish: Record<string, unknown> = { holat };
    if (holat === "yakunlandi" || holat === "yozuv_tayyor") {
      yangilanish.yakunlangan_vaqt = new Date().toISOString();
    }
    const { error } = await client
      .from("xonalar")
      .update(yangilanish)
      .eq("id", xonaId);
    if (error) {
      console.error("Xona holatini yangilashda xato:", error.message);
    }
    return;
  }

  const topildi = getSinovXonalar().find((x) => x.id === xonaId);
  if (topildi) {
    topildi.holat = holat;
    if (holat === "yakunlandi" || holat === "yozuv_tayyor") {
      topildi.yakunlangan_vaqt = new Date().toISOString();
    }
  }
}

export interface YozuvFiltr {
  qidiruv?: string;
  sanaDan?: string;
  sanaGacha?: string;
  turi?: XonaTuri | "barchasi";
}

interface SupabaseYozuvRow extends Yozuv {
  xonalar:
    | { nomi: string; kod: string; turi: XonaTuri }
    | { nomi: string; kod: string; turi: XonaTuri }[]
    | null;
}

export async function yozuvlarRoyxatiniOlish(
  filtr?: YozuvFiltr
): Promise<{
  yozuvlar: YozuvXonaBilan[];
  manba: "supabase" | "sinov";
}> {
  const qidiruv = filtr?.qidiruv?.trim().toLowerCase() ?? "";
  const sanaDan = filtr?.sanaDan?.trim() ?? "";
  const sanaGacha = filtr?.sanaGacha?.trim() ?? "";
  const turi = filtr?.turi && filtr.turi !== "barchasi" ? filtr.turi : null;

  const client = getSupabaseServerClient();
  if (client) {
    let query = client
      .from("yozuvlar")
      .select(
        "id, xona_id, fayl_kaliti, fayl_nomi, hajm_bayt, davomiylik_soniya, mime_turi, holat, yaratilgan_vaqt, muddati_tugash_vaqti, xonalar(nomi, kod, turi)"
      )
      .order("yaratilgan_vaqt", { ascending: false });

    if (sanaDan) {
      query = query.gte("yaratilgan_vaqt", `${sanaDan}T00:00:00.000Z`);
    }
    if (sanaGacha) {
      query = query.lte("yaratilgan_vaqt", `${sanaGacha}T23:59:59.999Z`);
    }

    const { data, error } = await query;

    if (!error && data) {
      const qatorlar = (data as unknown as SupabaseYozuvRow[]).map((row) => {
        const xonaInfo = Array.isArray(row.xonalar)
          ? row.xonalar[0]
          : row.xonalar;
        return {
          id: row.id,
          xona_id: row.xona_id,
          fayl_kaliti: row.fayl_kaliti,
          fayl_nomi: row.fayl_nomi,
          hajm_bayt: Number(row.hajm_bayt ?? 0),
          davomiylik_soniya: Number(row.davomiylik_soniya ?? 0),
          mime_turi: row.mime_turi,
          holat: row.holat,
          yaratilgan_vaqt: row.yaratilgan_vaqt,
          muddati_tugash_vaqti: row.muddati_tugash_vaqti,
          xona_nomi: xonaInfo?.nomi ?? "Noma'lum xona",
          xona_kodi: xonaInfo?.kod ?? "",
          xona_turi: xonaInfo?.turi ?? "dars",
          hodisalar_soni: 0,
        } satisfies YozuvXonaBilan;
      });

      const filtrlangan = qatorlar.filter((item) => {
        if (turi && item.xona_turi !== turi) return false;
        if (
          qidiruv &&
          !item.xona_nomi.toLowerCase().includes(qidiruv) &&
          !item.xona_kodi.toLowerCase().includes(qidiruv)
        ) {
          return false;
        }
        return true;
      });

      return { yozuvlar: filtrlangan, manba: "supabase" };
    }
    console.error("Supabase yozuvlarni olishda xato:", error?.message);
  }

  const sinov = getSinovYozuvlar().filter((item) => {
    if (turi && item.xona_turi !== turi) return false;
    if (
      qidiruv &&
      !item.xona_nomi.toLowerCase().includes(qidiruv) &&
      !item.xona_kodi.toLowerCase().includes(qidiruv)
    ) {
      return false;
    }
    const itemSana = item.yaratilgan_vaqt.slice(0, 10);
    if (sanaDan && itemSana < sanaDan) return false;
    if (sanaGacha && itemSana > sanaGacha) return false;
    return true;
  });

  return { yozuvlar: [...sinov], manba: "sinov" };
}

export async function yozuvniIdBoyichaOlish(
  id: string
): Promise<YozuvXonaBilan | null> {
  const client = getSupabaseServerClient();
  if (client) {
    const { data, error } = await client
      .from("yozuvlar")
      .select(
        "id, xona_id, fayl_kaliti, fayl_nomi, hajm_bayt, davomiylik_soniya, mime_turi, holat, yaratilgan_vaqt, muddati_tugash_vaqti, xonalar(nomi, kod, turi)"
      )
      .eq("id", id)
      .maybeSingle();

    if (!error && data) {
      const row = data as unknown as SupabaseYozuvRow;
      const xonaInfo = Array.isArray(row.xonalar)
        ? row.xonalar[0]
        : row.xonalar;
      return {
        id: row.id,
        xona_id: row.xona_id,
        fayl_kaliti: row.fayl_kaliti,
        fayl_nomi: row.fayl_nomi,
        hajm_bayt: Number(row.hajm_bayt ?? 0),
        davomiylik_soniya: Number(row.davomiylik_soniya ?? 0),
        mime_turi: row.mime_turi,
        holat: row.holat,
        yaratilgan_vaqt: row.yaratilgan_vaqt,
        muddati_tugash_vaqti: row.muddati_tugash_vaqti,
        xona_nomi: xonaInfo?.nomi ?? "Noma'lum xona",
        xona_kodi: xonaInfo?.kod ?? "",
        xona_turi: xonaInfo?.turi ?? "dars",
        hodisalar_soni: 0,
      };
    }
  }

  return getSinovYozuvlar().find((y) => y.id === id) ?? null;
}

export interface YangiYozuvInput {
  xona_kod: string;
  fayl_kaliti: string;
  fayl_nomi: string;
  hajm_bayt: number;
  davomiylik_soniya: number;
  mime_turi?: string;
}

export async function yangiYozuvSaqlash(
  input: YangiYozuvInput
): Promise<{ yozuv: YozuvXonaBilan; manba: "supabase" | "sinov" }> {
  const xona = await xonaniKodBoyichaOlish(input.xona_kod);
  if (!xona) {
    throw new Error("Xona topilmadi.");
  }

  const hozir = new Date();
  const muddat = new Date(
    hozir.getTime() + YOZUV_SAQLASH_KUNLARI * 24 * 60 * 60 * 1000
  );
  const mimeTuri = input.mime_turi || "video/webm";

  const client = getSupabaseServerClient();
  if (client) {
    const { data, error } = await client
      .from("yozuvlar")
      .insert({
        xona_id: xona.id,
        fayl_kaliti: input.fayl_kaliti,
        fayl_nomi: input.fayl_nomi,
        hajm_bayt: Math.max(0, Math.round(input.hajm_bayt)),
        davomiylik_soniya: Math.max(0, Math.round(input.davomiylik_soniya)),
        mime_turi: mimeTuri,
        holat: "tayyor",
        muddati_tugash_vaqti: muddat.toISOString(),
      })
      .select(
        "id, xona_id, fayl_kaliti, fayl_nomi, hajm_bayt, davomiylik_soniya, mime_turi, holat, yaratilgan_vaqt, muddati_tugash_vaqti"
      )
      .single();

    if (!error && data) {
      await xonaHolatiniYangilash(xona.id, "yozuv_tayyor");
      const row = data as Yozuv;
      return {
        yozuv: {
          ...row,
          hajm_bayt: Number(row.hajm_bayt ?? 0),
          davomiylik_soniya: Number(row.davomiylik_soniya ?? 0),
          xona_nomi: xona.nomi,
          xona_kodi: xona.kod,
          xona_turi: xona.turi,
          hodisalar_soni: 0,
        },
        manba: "supabase",
      };
    }
    console.error("Supabase yozuv saqlashda xato:", error?.message);
  }

  const yangi: YozuvXonaBilan = {
    id: `local-yozuv-${Date.now()}`,
    xona_id: xona.id,
    xona_nomi: xona.nomi,
    xona_kodi: xona.kod,
    xona_turi: xona.turi,
    fayl_kaliti: input.fayl_kaliti,
    fayl_nomi: input.fayl_nomi,
    hajm_bayt: Math.max(0, Math.round(input.hajm_bayt)),
    davomiylik_soniya: Math.max(0, Math.round(input.davomiylik_soniya)),
    mime_turi: mimeTuri,
    holat: "tayyor",
    hodisalar_soni: 0,
    yaratilgan_vaqt: hozir.toISOString(),
    muddati_tugash_vaqti: muddat.toISOString(),
  };
  getSinovYozuvlar().unshift(yangi);
  await xonaHolatiniYangilash(xona.id, "yozuv_tayyor");
  return { yozuv: yangi, manba: "sinov" };
}
