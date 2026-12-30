import { cookies } from "next/headers";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  AdminStatistika,
  Hodisa,
  HodisaTuri,
  Ishtirokchi,
  IshtirokchiHolat,
  Oqituvchi,
  Xona,
  XonaHolat,
  XonaTuri,
  Yozuv,
  YozuvXonaBilan,
} from "./types";
import { faylOchirish, isR2Configured } from "./r2";
import { xonaKodiYarat } from "./utils";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const YOZUV_SAQLASH_KUNLARI = 30;
export const COOKIE_DEMO_XONALAR = "ok_demo_xonalar";
export const COOKIE_DEMO_ISHTIROKCHILAR = "ok_demo_ishtirokchilar";

export const YOPILGAN_XONA_HOLATLARI: readonly XonaHolat[] = [
  "yakunlandi",
  "yozuv_tayyor",
  "muddati_otdi",
];

export function xonaYopilganmi(holat: XonaHolat): boolean {
  return YOPILGAN_XONA_HOLATLARI.includes(holat);
}

const RUXSAT_ETILGAN_OTISHLAR: Record<XonaHolat, readonly XonaHolat[]> = {
  yaratildi: ["kutilmoqda", "faol", "yakunlandi"],
  kutilmoqda: ["faol", "yakunlandi", "yozuv_tayyor"],
  faol: ["yakunlandi", "yozuv_tayyor"],
  yakunlandi: ["yozuv_tayyor", "muddati_otdi"],
  yozuv_tayyor: ["muddati_otdi"],
  muddati_otdi: [],
};

export function xonaHolatOtishiMumkinmi(
  joriy: XonaHolat,
  yangi: XonaHolat
): boolean {
  if (joriy === yangi) return true;
  return RUXSAT_ETILGAN_OTISHLAR[joriy]?.includes(yangi) ?? false;
}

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

export interface OqituvchiKontekst {
  oqituvchiId: string;
  supabaseClient?: SupabaseClient | null;
}

function getEffectiveClient(kontekst?: OqituvchiKontekst): SupabaseClient | null {
  // Server tomonida sessiya allaqachon getJoriySessiya() bilan tekshirilgan va
  // barcha so'rovlar oqituvchi_id bo'yicha filtrlangan; service role client RLS/JWT
  // uzilishlarisiz barqaror ishlaydi (RLS esa tashqi anon/browser so'rovlarini himoya qiladi).
  const server = getSupabaseServerClient();
  if (server) return server;
  if (kontekst?.supabaseClient) return kontekst.supabaseClient;
  return null;
}

/**
 * 4 ta sinov xonasi, sinov yozuvlari va ishtirokchilar (Supabase ulanmagan holatda ham
 * lokal sinov uchun zaxira ro'yxat; Supabase ulanganda bazadan o'qiladi).
 */
const globalForSeed = globalThis as unknown as {
  __sinovXonalar?: Xona[];
  __sinovYozuvlar?: YozuvXonaBilan[];
  __sinovIshtirokchilar?: Ishtirokchi[];
  __sinovHodisalar?: Hodisa[];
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
        oqituvchi_id: "demo-oqituvchi-1",
        yaratilgan_vaqt: "2026-12-26T09:00:00.000Z",
      },
      {
        id: "seed-2",
        nomi: "Ingliz tili — IELTS Writing imtihoni",
        turi: "imtihon",
        kod: "iel-204b",
        holat: "kutilmoqda",
        oqituvchi_id: "demo-oqituvchi-1",
        yaratilgan_vaqt: "2026-12-26T10:30:00.000Z",
      },
      {
        id: "seed-3",
        nomi: "Fizika — Mexanika bo'yicha nazorat ishi",
        turi: "imtihon",
        kod: "fiz-318c",
        holat: "kutilmoqda",
        oqituvchi_id: "demo-oqituvchi-2",
        yaratilgan_vaqt: "2026-12-26T12:00:00.000Z",
      },
      {
        id: "seed-4",
        nomi: "Frontend asoslari — 4-guruh amaliyot",
        turi: "dars",
        kod: "frt-412d",
        holat: "yozuv_tayyor",
        oqituvchi_id: "demo-oqituvchi-1",
        yaratilgan_vaqt: "2026-12-25T15:00:00.000Z",
        yakunlangan_vaqt: "2026-12-25T16:15:00.000Z",
      },
    ];
  }
  return globalForSeed.__sinovXonalar;
}

export async function getCookieDemoXonalar(): Promise<Xona[]> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(COOKIE_DEMO_XONALAR)?.value;
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is Xona =>
        Boolean(x) &&
        typeof x === "object" &&
        typeof (x as Xona).id === "string" &&
        typeof (x as Xona).kod === "string" &&
        typeof (x as Xona).nomi === "string"
    );
  } catch {
    return [];
  }
}

async function getBarchaSinovXonalar(): Promise<Xona[]> {
  const cookieXonalar = await getCookieDemoXonalar();
  const seedXonalar = getSinovXonalar();
  const korilganKodlar = new Set<string>();
  const natija: Xona[] = [];

  for (const x of [...cookieXonalar, ...seedXonalar]) {
    const kod = x.kod.toLowerCase();
    if (!korilganKodlar.has(kod)) {
      korilganKodlar.add(kod);
      natija.push(x);
    }
  }
  return natija;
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

function getSinovIshtirokchilar(): Ishtirokchi[] {
  if (!globalForSeed.__sinovIshtirokchilar) {
    globalForSeed.__sinovIshtirokchilar = [];
  }
  return globalForSeed.__sinovIshtirokchilar;
}

export async function getCookieDemoIshtirokchilar(): Promise<Ishtirokchi[]> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(COOKIE_DEMO_ISHTIROKCHILAR)?.value;
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i): i is Ishtirokchi =>
        Boolean(i) &&
        typeof i === "object" &&
        typeof (i as Ishtirokchi).id === "string" &&
        typeof (i as Ishtirokchi).xona_id === "string"
    );
  } catch {
    return [];
  }
}

async function getBarchaSinovIshtirokchilar(): Promise<Ishtirokchi[]> {
  const cookieList = await getCookieDemoIshtirokchilar();
  const memList = getSinovIshtirokchilar();
  const korilgan = new Set<string>();
  const natija: Ishtirokchi[] = [];
  for (const item of [...cookieList, ...memList]) {
    if (!korilgan.has(item.id)) {
      korilgan.add(item.id);
      natija.push(item);
    }
  }
  return natija;
}

function getSinovHodisalar(): Hodisa[] {
  if (!globalForSeed.__sinovHodisalar) {
    globalForSeed.__sinovHodisalar = [];
  }
  return globalForSeed.__sinovHodisalar;
}

export async function xonalarRoyxatiniOlish(
  kontekst: OqituvchiKontekst
): Promise<{
  xonalar: Xona[];
  manba: "supabase" | "sinov";
}> {
  const client = getEffectiveClient(kontekst);
  if (client) {
    const { data, error } = await client
      .from("xonalar")
      .select("id, nomi, turi, kod, holat, oqituvchi_id, yaratilgan_vaqt, yakunlangan_vaqt")
      .eq("oqituvchi_id", kontekst.oqituvchiId)
      .order("yaratilgan_vaqt", { ascending: false });

    if (!error && data) {
      return { xonalar: data as Xona[], manba: "supabase" };
    }
    console.error("Supabase xonalarni olishda xato:", error?.message);
  }
  const barchaSinov = await getBarchaSinovXonalar();
  return {
    xonalar: barchaSinov.filter(
      (x) => x.oqituvchi_id === kontekst.oqituvchiId
    ),
    manba: "sinov",
  };
}

/**
 * O'quvchi kirish sahifasi va token tekshiruvi uchun kod bo'yicha xonani topadi.
 * Agar kontekst berilsa, faqat shu o'qituvchiga tegishli xonani qaytaradi.
 */
export async function xonaniKodBoyichaOlish(
  kod: string,
  kontekst?: OqituvchiKontekst
): Promise<Xona | null> {
  const tozaKod = kod.trim().toLowerCase();
  const client = getEffectiveClient(kontekst);
  if (client) {
    let query = client
      .from("xonalar")
      .select("id, nomi, turi, kod, holat, oqituvchi_id, yaratilgan_vaqt, yakunlangan_vaqt")
      .eq("kod", tozaKod);

    if (kontekst?.oqituvchiId) {
      query = query.eq("oqituvchi_id", kontekst.oqituvchiId);
    }

    const { data, error } = await query.maybeSingle();

    if (!error && data) {
      return data as Xona;
    }
    if (kontekst?.oqituvchiId) {
      return null;
    }
  }
  const barchaSinov = await getBarchaSinovXonalar();
  const topildi =
    barchaSinov.find((x) => x.kod.toLowerCase() === tozaKod) ?? null;
  if (!topildi) return null;
  if (kontekst?.oqituvchiId && topildi.oqituvchi_id !== kontekst.oqituvchiId) {
    return null;
  }
  return topildi;
}

export async function yangiXonaYaratish(
  nomi: string,
  turi: XonaTuri,
  kontekst: OqituvchiKontekst
): Promise<{ xona: Xona; manba: "supabase" | "sinov" }> {
  const kod = xonaKodiYarat();
  const client = getEffectiveClient(kontekst);

  if (client) {
    const { data, error } = await client
      .from("xonalar")
      .insert({
        nomi: nomi.trim(),
        turi,
        kod,
        holat: "yaratildi",
        oqituvchi_id: kontekst.oqituvchiId,
      })
      .select("id, nomi, turi, kod, holat, oqituvchi_id, yaratilgan_vaqt, yakunlangan_vaqt")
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
    holat: "yaratildi",
    oqituvchi_id: kontekst.oqituvchiId,
    yaratilgan_vaqt: new Date().toISOString(),
  };
  getSinovXonalar().unshift(yangi);
  return { xona: yangi, manba: "sinov" };
}

export async function xonaHolatiniYangilash(
  xonaId: string,
  holat: XonaHolat,
  kontekst?: OqituvchiKontekst
): Promise<void> {
  const client = getEffectiveClient(kontekst);
  if (client) {
    const yangilanish: Record<string, unknown> = { holat };
    if (holat === "yakunlandi" || holat === "yozuv_tayyor") {
      yangilanish.yakunlangan_vaqt = new Date().toISOString();
    }
    let query = client.from("xonalar").update(yangilanish).eq("id", xonaId);
    if (kontekst?.oqituvchiId) {
      query = query.eq("oqituvchi_id", kontekst.oqituvchiId);
    }
    const { error } = await query;
    if (error) {
      console.error("Xona holatini yangilashda xato:", error.message);
    }
    return;
  }

  const topildi = getSinovXonalar().find((x) => x.id === xonaId);
  if (
    topildi &&
    (!kontekst?.oqituvchiId || topildi.oqituvchi_id === kontekst.oqituvchiId)
  ) {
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
    | { nomi: string; kod: string; turi: XonaTuri; oqituvchi_id?: string | null }
    | { nomi: string; kod: string; turi: XonaTuri; oqituvchi_id?: string | null }[]
    | null;
}

export async function yozuvlarRoyxatiniOlish(
  kontekst: OqituvchiKontekst,
  filtr?: YozuvFiltr
): Promise<{
  yozuvlar: YozuvXonaBilan[];
  manba: "supabase" | "sinov";
}> {
  const qidiruv = filtr?.qidiruv?.trim().toLowerCase() ?? "";
  const sanaDan = filtr?.sanaDan?.trim() ?? "";
  const sanaGacha = filtr?.sanaGacha?.trim() ?? "";
  const turi = filtr?.turi && filtr.turi !== "barchasi" ? filtr.turi : null;

  const client = getEffectiveClient(kontekst);
  if (client) {
    let query = client
      .from("yozuvlar")
      .select(
        "id, xona_id, fayl_kaliti, fayl_nomi, hajm_bayt, davomiylik_soniya, mime_turi, holat, yaratilgan_vaqt, muddati_tugash_vaqti, xonalar!inner(nomi, kod, turi, oqituvchi_id)"
      )
      .eq("xonalar.oqituvchi_id", kontekst.oqituvchiId)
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

  const ozXonaIdlar = new Set(
    getSinovXonalar()
      .filter((x) => x.oqituvchi_id === kontekst.oqituvchiId)
      .map((x) => x.id)
  );

  const sinov = getSinovYozuvlar().filter((item) => {
    if (!ozXonaIdlar.has(item.xona_id)) return false;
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
  id: string,
  kontekst: OqituvchiKontekst
): Promise<YozuvXonaBilan | null> {
  const client = getEffectiveClient(kontekst);
  if (client) {
    const { data, error } = await client
      .from("yozuvlar")
      .select(
        "id, xona_id, fayl_kaliti, fayl_nomi, hajm_bayt, davomiylik_soniya, mime_turi, holat, yaratilgan_vaqt, muddati_tugash_vaqti, xonalar!inner(nomi, kod, turi, oqituvchi_id)"
      )
      .eq("id", id)
      .eq("xonalar.oqituvchi_id", kontekst.oqituvchiId)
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
    return null;
  }

  const ozXonaIdlar = new Set(
    getSinovXonalar()
      .filter((x) => x.oqituvchi_id === kontekst.oqituvchiId)
      .map((x) => x.id)
  );
  const topildi = getSinovYozuvlar().find((y) => y.id === id) ?? null;
  if (!topildi || !ozXonaIdlar.has(topildi.xona_id)) return null;
  return topildi;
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
  input: YangiYozuvInput,
  kontekst: OqituvchiKontekst
): Promise<{ yozuv: YozuvXonaBilan; manba: "supabase" | "sinov" }> {
  const xona = await xonaniKodBoyichaOlish(input.xona_kod, kontekst);
  if (!xona) {
    throw new Error("Xona topilmadi yoki sizga tegishli emas.");
  }

  const hozir = new Date();
  const muddat = new Date(
    hozir.getTime() + YOZUV_SAQLASH_KUNLARI * 24 * 60 * 60 * 1000
  );
  const mimeTuri = input.mime_turi || "video/webm";

  const client = getEffectiveClient(kontekst);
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
      await xonaHolatiniYangilash(xona.id, "yozuv_tayyor", kontekst);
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
  await xonaHolatiniYangilash(xona.id, "yozuv_tayyor", kontekst);
  return { yozuv: yangi, manba: "sinov" };
}

export interface YangiIshtirokchiInput {
  xona_id: string;
  ism: string;
  livekit_identity: string;
  rozilik_berdi: boolean;
  rozilik_vaqti: string;
  qurilma_turi: "noutbuk" | "telefon";
  holat?: IshtirokchiHolat;
}

export async function ishtirokchiQoshish(
  input: YangiIshtirokchiInput
): Promise<{ ishtirokchi: Ishtirokchi; manba: "supabase" | "sinov" }> {
  const boshlangichHolat: IshtirokchiHolat = input.holat ?? "qabul_qilindi";
  const client = getSupabaseServerClient();
  if (client) {
    const { data, error } = await client
      .from("ishtirokchilar")
      .insert({
        xona_id: input.xona_id,
        ism: input.ism,
        livekit_identity: input.livekit_identity,
        rozilik_berdi: input.rozilik_berdi,
        rozilik_vaqti: input.rozilik_vaqti,
        holat: boshlangichHolat,
        qurilma_turi: input.qurilma_turi,
      })
      .select(
        "id, xona_id, ism, livekit_identity, rozilik_berdi, rozilik_vaqti, holat, qurilma_turi, kirgan_vaqt, chiqqan_vaqt"
      )
      .single();

    if (!error && data) {
      return { ishtirokchi: data as Ishtirokchi, manba: "supabase" };
    }
    console.error("Supabase ishtirokchi saqlashda xato:", error?.message);
  }

  const yangi: Ishtirokchi = {
    id: `local-ishtirokchi-${Date.now()}`,
    xona_id: input.xona_id,
    ism: input.ism,
    livekit_identity: input.livekit_identity,
    rozilik_berdi: input.rozilik_berdi,
    rozilik_vaqti: input.rozilik_vaqti,
    holat: boshlangichHolat,
    qurilma_turi: input.qurilma_turi,
    kirgan_vaqt: new Date().toISOString(),
    chiqqan_vaqt: null,
  };
  getSinovIshtirokchilar().unshift(yangi);
  return { ishtirokchi: yangi, manba: "sinov" };
}

export async function ishtirokchilarRoyxatiniOlish(
  xonaId: string,
  kontekst?: OqituvchiKontekst
): Promise<Ishtirokchi[]> {
  const client = getEffectiveClient(kontekst);
  if (client) {
    const { data, error } = await client
      .from("ishtirokchilar")
      .select(
        "id, xona_id, ism, livekit_identity, rozilik_berdi, rozilik_vaqti, holat, qurilma_turi, kirgan_vaqt, chiqqan_vaqt"
      )
      .eq("xona_id", xonaId)
      .order("kirgan_vaqt", { ascending: false });

    if (!error && data) {
      return data as Ishtirokchi[];
    }
    console.error("Supabase ishtirokchilarni olishda xato:", error?.message);
  }

  const barcha = await getBarchaSinovIshtirokchilar();
  return barcha.filter((i) => i.xona_id === xonaId);
}

export async function ishtirokchiniIdBoyichaOlish(
  ishtirokchiId: string,
  kontekst?: OqituvchiKontekst
): Promise<Ishtirokchi | null> {
  const client = getEffectiveClient(kontekst);
  if (client) {
    const { data, error } = await client
      .from("ishtirokchilar")
      .select(
        "id, xona_id, ism, livekit_identity, rozilik_berdi, rozilik_vaqti, holat, qurilma_turi, kirgan_vaqt, chiqqan_vaqt"
      )
      .eq("id", ishtirokchiId)
      .maybeSingle();

    if (!error && data) {
      return data as Ishtirokchi;
    }
    return null;
  }

  const barcha = await getBarchaSinovIshtirokchilar();
  return barcha.find((i) => i.id === ishtirokchiId) ?? null;
}

export async function ishtirokchiHolatiniYangilash(
  ishtirokchiId: string,
  holat: IshtirokchiHolat,
  kontekst?: OqituvchiKontekst
): Promise<Ishtirokchi | null> {
  const chiqqan =
    holat === "chiqdi" || holat === "rad_etildi" || holat === "chiqarildi"
      ? new Date().toISOString()
      : null;

  const client = getEffectiveClient(kontekst);
  if (client) {
    const yangilanish: Record<string, unknown> = { holat };
    if (chiqqan) {
      yangilanish.chiqqan_vaqt = chiqqan;
    }
    const { data, error } = await client
      .from("ishtirokchilar")
      .update(yangilanish)
      .eq("id", ishtirokchiId)
      .select(
        "id, xona_id, ism, livekit_identity, rozilik_berdi, rozilik_vaqti, holat, qurilma_turi, kirgan_vaqt, chiqqan_vaqt"
      )
      .maybeSingle();

    if (!error && data) {
      return data as Ishtirokchi;
    }
    console.error("Supabase ishtirokchi holatini yangilashda xato:", error?.message);
    return null;
  }

  const topildi = getSinovIshtirokchilar().find((i) => i.id === ishtirokchiId);
  if (!topildi) return null;
  topildi.holat = holat;
  if (chiqqan) {
    topildi.chiqqan_vaqt = chiqqan;
  }
  return topildi;
}

export interface YangiHodisaInput {
  xona_id: string;
  ishtirokchi_id?: string | null;
  ishtirokchi_ismi: string;
  turi: HodisaTuri;
  tafsilot?: string | null;
}

export async function hodisaQoshish(
  input: YangiHodisaInput
): Promise<{ hodisa: Hodisa; manba: "supabase" | "sinov" }> {
  const client = getSupabaseServerClient();
  if (client) {
    const { data, error } = await client
      .from("hodisalar")
      .insert({
        xona_id: input.xona_id,
        ishtirokchi_id: input.ishtirokchi_id ?? null,
        ishtirokchi_ismi: input.ishtirokchi_ismi,
        turi: input.turi,
        tafsilot: input.tafsilot ?? null,
      })
      .select(
        "id, xona_id, ishtirokchi_id, ishtirokchi_ismi, turi, tafsilot, yaratilgan_vaqt"
      )
      .single();

    if (!error && data) {
      return { hodisa: data as Hodisa, manba: "supabase" };
    }
    console.error("Supabase hodisa saqlashda xato:", error?.message);
  }

  const yangi: Hodisa = {
    id: `local-hodisa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    xona_id: input.xona_id,
    ishtirokchi_id: input.ishtirokchi_id ?? null,
    ishtirokchi_ismi: input.ishtirokchi_ismi,
    turi: input.turi,
    tafsilot: input.tafsilot ?? null,
    yaratilgan_vaqt: new Date().toISOString(),
  };
  getSinovHodisalar().unshift(yangi);
  return { hodisa: yangi, manba: "sinov" };
}

export async function hodisalarRoyxatiniOlish(
  xonaId: string,
  kontekst?: OqituvchiKontekst
): Promise<Hodisa[]> {
  const client = getEffectiveClient(kontekst);
  if (client) {
    const { data, error } = await client
      .from("hodisalar")
      .select(
        "id, xona_id, ishtirokchi_id, ishtirokchi_ismi, turi, tafsilot, yaratilgan_vaqt"
      )
      .eq("xona_id", xonaId)
      .order("yaratilgan_vaqt", { ascending: false })
      .limit(200);

    if (!error && data) {
      return data as Hodisa[];
    }
    console.error("Supabase hodisalarni olishda xato:", error?.message);
  }

  return getSinovHodisalar().filter((h) => h.xona_id === xonaId);
}

export async function adminStatistikaOlish(
  sinovOqituvchilar?: Oqituvchi[]
): Promise<AdminStatistika> {
  const yettiKunOldin = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000
  ).toISOString();
  const r2Ulangan = isR2Configured();

  const client = getSupabaseServerClient();
  if (client) {
    const [xonalarRes, oqituvchilarRes, yozuvlarRes] = await Promise.all([
      client
        .from("xonalar")
        .select("id, turi, yaratilgan_vaqt")
        .gte("yaratilgan_vaqt", yettiKunOldin),
      client.from("oqituvchilar").select("id, rol, faol"),
      client.from("yozuvlar").select("id, hajm_bayt, holat").eq("holat", "tayyor"),
    ]);

    if (!xonalarRes.error && !oqituvchilarRes.error && !yozuvlarRes.error) {
      const haftalikXonalar = (xonalarRes.data ?? []) as Array<{
        id: string;
        turi: XonaTuri;
      }>;
      const barchaOqituvchilar = (oqituvchilarRes.data ?? []) as Array<{
        id: string;
        rol: string;
        faol: boolean;
      }>;
      const tayyorYozuvlar = (yozuvlarRes.data ?? []) as Array<{
        id: string;
        hajm_bayt: number | null;
      }>;

      const faqatOqituvchilar = barchaOqituvchilar.filter(
        (o) => o.rol === "oqituvchi"
      );

      return {
        haftalikSessiyalar: haftalikXonalar.length,
        haftalikDarslar: haftalikXonalar.filter((x) => x.turi === "dars").length,
        haftalikImtihonlar: haftalikXonalar.filter((x) => x.turi === "imtihon")
          .length,
        jamiOqituvchilar: faqatOqituvchilar.length,
        faolOqituvchilar: faqatOqituvchilar.filter((o) => o.faol).length,
        bloklanganOqituvchilar: faqatOqituvchilar.filter((o) => !o.faol).length,
        saqlanganVideolar: tayyorYozuvlar.length,
        videolarHajmiBayt: tayyorYozuvlar.reduce(
          (jami, y) => jami + Number(y.hajm_bayt ?? 0),
          0
        ),
        r2Ulangan,
        manba: "supabase",
      };
    }

    console.error(
      "Admin statistikasini olishda xato:",
      xonalarRes.error?.message ||
        oqituvchilarRes.error?.message ||
        yozuvlarRes.error?.message
    );
  }

  const haftalikXonalar = getSinovXonalar().filter(
    (x) => x.yaratilgan_vaqt >= yettiKunOldin
  );
  const faqatOqituvchilar = (sinovOqituvchilar ?? []).filter(
    (o) => o.rol === "oqituvchi"
  );
  const tayyorYozuvlar = getSinovYozuvlar().filter((y) => y.holat === "tayyor");

  return {
    haftalikSessiyalar: haftalikXonalar.length,
    haftalikDarslar: haftalikXonalar.filter((x) => x.turi === "dars").length,
    haftalikImtihonlar: haftalikXonalar.filter((x) => x.turi === "imtihon")
      .length,
    jamiOqituvchilar: faqatOqituvchilar.length,
    faolOqituvchilar: faqatOqituvchilar.filter((o) => o.faol).length,
    bloklanganOqituvchilar: faqatOqituvchilar.filter((o) => !o.faol).length,
    saqlanganVideolar: tayyorYozuvlar.length,
    videolarHajmiBayt: tayyorYozuvlar.reduce(
      (jami, y) => jami + Number(y.hajm_bayt ?? 0),
      0
    ),
    r2Ulangan,
    manba: "sinov",
  };
}

export interface YozuvTozalashNatija {
  topildi: number;
  tozalandi: number;
  r2Ochirildi: number;
  xatolar: Array<{ yozuv_id: string; fayl_kaliti: string; xato: string }>;
  manba: "supabase" | "sinov";
  bajarilgan_vaqt: string;
}

export async function muddatiOtganYozuvlarniTozalash(): Promise<YozuvTozalashNatija> {
  const hozirIso = new Date().toISOString();
  const r2Ulangan = isR2Configured();
  const xatolar: YozuvTozalashNatija["xatolar"] = [];
  let tozalandi = 0;
  let r2Ochirildi = 0;

  const client = getSupabaseServerClient();
  if (client) {
    const { data, error } = await client
      .from("yozuvlar")
      .select("id, xona_id, fayl_kaliti, muddati_tugash_vaqti")
      .eq("holat", "tayyor")
      .lte("muddati_tugash_vaqti", hozirIso)
      .limit(200);

    if (error) {
      throw new Error(`Muddati o'tgan yozuvlarni olishda xato: ${error.message}`);
    }

    const royxat = (data ?? []) as Array<{
      id: string;
      xona_id: string;
      fayl_kaliti: string;
      muddati_tugash_vaqti: string;
    }>;

    const yangilanganXonaIdlar = new Set<string>();

    for (const yozuv of royxat) {
      if (r2Ulangan) {
        const ochirish = await faylOchirish(yozuv.fayl_kaliti);
        if (!ochirish.ochirildi) {
          xatolar.push({
            yozuv_id: yozuv.id,
            fayl_kaliti: yozuv.fayl_kaliti,
            xato: ochirish.xato ?? "R2 faylni o'chirib bo'lmadi",
          });
          continue;
        }
        r2Ochirildi += 1;
      }

      const { error: updateError } = await client
        .from("yozuvlar")
        .update({ holat: "muddati_otdi" })
        .eq("id", yozuv.id);

      if (updateError) {
        xatolar.push({
          yozuv_id: yozuv.id,
          fayl_kaliti: yozuv.fayl_kaliti,
          xato: `Bazada holatni yangilash xatosi: ${updateError.message}`,
        });
        continue;
      }

      tozalandi += 1;
      yangilanganXonaIdlar.add(yozuv.xona_id);
    }

    // Xonada boshqa faol (tayyor) yozuv qolmagan bo'lsa, xona holatini ham muddati_otdi qilamiz
    for (const xonaId of yangilanganXonaIdlar) {
      const { count } = await client
        .from("yozuvlar")
        .select("id", { count: "exact", head: true })
        .eq("xona_id", xonaId)
        .eq("holat", "tayyor");

      if ((count ?? 0) === 0) {
        await client
          .from("xonalar")
          .update({ holat: "muddati_otdi" })
          .eq("id", xonaId)
          .in("holat", ["yakunlandi", "yozuv_tayyor"]);
      }
    }

    return {
      topildi: royxat.length,
      tozalandi,
      r2Ochirildi,
      xatolar,
      manba: "supabase",
      bajarilgan_vaqt: hozirIso,
    };
  }

  // Sinov (in-memory) rejimida muddati o'tgan yozuvlarni belgilash
  const sinovYozuvlar = getSinovYozuvlar();
  const muddatiOtganlar = sinovYozuvlar.filter(
    (y) => y.holat === "tayyor" && y.muddati_tugash_vaqti <= hozirIso
  );

  for (const yozuv of muddatiOtganlar) {
    yozuv.holat = "muddati_otdi";
    tozalandi += 1;
    const xona = getSinovXonalar().find((x) => x.id === yozuv.xona_id);
    if (xona && (xona.holat === "yozuv_tayyor" || xona.holat === "yakunlandi")) {
      const qolgan = sinovYozuvlar.some(
        (boshqa) => boshqa.xona_id === xona.id && boshqa.holat === "tayyor"
      );
      if (!qolgan) {
        xona.holat = "muddati_otdi";
      }
    }
  }

  return {
    topildi: muddatiOtganlar.length,
    tozalandi,
    r2Ochirildi,
    xatolar,
    manba: "sinov",
    bajarilgan_vaqt: hozirIso,
  };
}
