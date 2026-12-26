import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Xona, XonaTuri } from "./types";
import { xonaKodiYarat } from "./utils";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

function isRealValue(val: string): boolean {
  return Boolean(
    val &&
      !val.includes("your-project") &&
      !val.includes("your-supabase") &&
      val.startsWith("http")
  );
}

export function isSupabaseConfigured(): boolean {
  return isRealValue(supabaseUrl) && Boolean(supabaseAnonKey && !supabaseAnonKey.includes("your-supabase"));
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
 * 4 ta sinov xonasi (Supabase ulanmagan holatda ham SPRINT 1 qabul mezonini
 * tekshirish uchun zaxira seed ro'yxat; Supabase ulanganda bazadan o'qiladi).
 */
const globalForSeed = globalThis as unknown as { __sinovXonalar?: Xona[] };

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
        holat: "yakunlandi",
        yaratilgan_vaqt: "2026-12-25T15:00:00.000Z",
      },
    ];
  }
  return globalForSeed.__sinovXonalar;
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
