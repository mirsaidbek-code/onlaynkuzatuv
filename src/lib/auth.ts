import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Oqituvchi } from "./types";
import { getSupabaseServerClient, isSupabaseConfigured } from "./supabase";

export const COOKIE_ACCESS_TOKEN = "ok_access_token";
export const COOKIE_REFRESH_TOKEN = "ok_refresh_token";
export const COOKIE_DEMO_SESSION = "ok_demo_session";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export function isSupabaseServiceRoleConfigured(): boolean {
  return (
    isSupabaseConfigured() &&
    Boolean(supabaseServiceKey && !supabaseServiceKey.includes("your-supabase"))
  );
}

const DEMO_SECRET =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.LIVEKIT_API_SECRET ||
  "onlayn-kuzatuv-local-demo-secret";

export type SinovOqituvchi = Oqituvchi & { parol: string };

const globalForAuth = globalThis as unknown as {
  __sinovOqituvchilar?: SinovOqituvchi[];
};

export function getSinovOqituvchilar(): SinovOqituvchi[] {
  if (!globalForAuth.__sinovOqituvchilar) {
    globalForAuth.__sinovOqituvchilar = [
      {
        id: "demo-admin-1",
        auth_user_id: "demo-auth-admin",
        ism: "Texnik Admin",
        email: "admin@onlaynkuzatuv.uz",
        telefon: "+998900000001",
        rol: "admin",
        faol: true,
        yaratilgan_vaqt: "2026-12-26T07:30:00.000Z",
        parol: "admin1234",
      },
      {
        id: "demo-oqituvchi-1",
        auth_user_id: "demo-auth-1",
        ism: "Demo O'qituvchi",
        email: "oqituvchi@onlaynkuzatuv.uz",
        telefon: "+998901234567",
        rol: "oqituvchi",
        faol: true,
        yaratilgan_vaqt: "2026-12-26T08:00:00.000Z",
        parol: "demo1234",
      },
      {
        id: "demo-oqituvchi-2",
        auth_user_id: "demo-auth-2",
        ism: "Ikkinchi O'qituvchi",
        email: "oqituvchi2@onlaynkuzatuv.uz",
        telefon: "+998907654321",
        rol: "oqituvchi",
        faol: true,
        yaratilgan_vaqt: "2026-12-26T08:05:00.000Z",
        parol: "demo1234",
      },
    ];
  }
  return globalForAuth.__sinovOqituvchilar;
}

export interface JoriySessiya {
  oqituvchi: Oqituvchi;
  accessToken: string | null;
  refreshToken?: string | null;
  manba: "supabase" | "sinov";
}

function demoTokenImzola(oqituvchiId: string): string {
  const hmac = crypto
    .createHmac("sha256", DEMO_SECRET)
    .update(oqituvchiId)
    .digest("hex");
  return `${oqituvchiId}.${hmac}`;
}

function demoTokenTekshir(token: string): Oqituvchi | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [id, sig] = parts;
  const kutilgan = crypto
    .createHmac("sha256", DEMO_SECRET)
    .update(id)
    .digest("hex");
  if (sig.length !== kutilgan.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(kutilgan))) {
    return null;
  }
  const topildi = getSinovOqituvchilar().find((o) => o.id === id && o.faol);
  if (!topildi) return null;
  const { parol: _parol, ...oqituvchi } = topildi;
  void _parol;
  return oqituvchi;
}

export function getSupabaseAnonClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getSupabaseUserClient(accessToken: string): SupabaseClient | null {
  if (!isSupabaseConfigured() || !accessToken) return null;
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

export function telefonNormallashtir(qiymat: string): string {
  const toza = qiymat.replace(/[\s\-()]/g, "");
  if (toza.startsWith("+")) return toza;
  if (toza.startsWith("998") && toza.length === 12) return `+${toza}`;
  return toza;
}

async function supabaseOqituvchiTopish({
  authUserId,
  email,
  telefon,
}: {
  authUserId: string;
  email?: string | null;
  telefon?: string | null;
}): Promise<Oqituvchi | null> {
  const adminClient = getSupabaseServerClient();
  if (!adminClient) return null;

  const { data: byAuth } = await adminClient
    .from("oqituvchilar")
    .select("id, auth_user_id, ism, email, telefon, rol, faol, yaratilgan_vaqt")
    .eq("auth_user_id", authUserId)
    .maybeSingle();

  if (byAuth) {
    return byAuth as Oqituvchi;
  }

  // Agar admin o'qituvchini email/telefon bilan oldindan qo'shgan bo'lsa, auth_user_id ni bog'laymiz
  if (email) {
    const { data: byEmail } = await adminClient
      .from("oqituvchilar")
      .select("id, auth_user_id, ism, email, telefon, rol, faol, yaratilgan_vaqt")
      .eq("email", email.toLowerCase())
      .maybeSingle();

    if (byEmail) {
      await adminClient
        .from("oqituvchilar")
        .update({ auth_user_id: authUserId })
        .eq("id", byEmail.id);
      return { ...(byEmail as Oqituvchi), auth_user_id: authUserId };
    }
  }

  if (telefon) {
    const normTel = telefonNormallashtir(telefon);
    const { data: byTel } = await adminClient
      .from("oqituvchilar")
      .select("id, auth_user_id, ism, email, telefon, rol, faol, yaratilgan_vaqt")
      .eq("telefon", normTel)
      .maybeSingle();

    if (byTel) {
      await adminClient
        .from("oqituvchilar")
        .update({ auth_user_id: authUserId })
        .eq("id", byTel.id);
      return { ...(byTel as Oqituvchi), auth_user_id: authUserId };
    }
  }

  return null;
}

const ADMIN_EMAILS_DEFAULT = [
  "turgunovmirsaidbek010@gmail.com",
  "admin@onlaynkuzatuv.uz",
];

function isAdminEmail(email: string): boolean {
  const norm = email.trim().toLowerCase();
  const envRaw = process.env.ADMIN_EMAILS ?? "";
  const envList = envRaw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return [...ADMIN_EMAILS_DEFAULT, ...envList].includes(norm);
}

export async function oqituvchiRoyxatdanOtish({
  ism,
  email,
  parol,
}: {
  ism: string;
  email: string;
  parol: string;
}): Promise<
  | {
      ok: true;
      sessiya: JoriySessiya;
      demoToken?: string;
    }
  | {
      ok: false;
      xato: string;
      status: number;
    }
> {
  const tozaIsm = ism.trim();
  const tozaEmail = email.trim().toLowerCase();

  if (tozaIsm.length < 2) {
    return {
      ok: false,
      xato: "Ism-familiya kamida 2 ta belgidan iborat bo'lishi kerak.",
      status: 400,
    };
  }

  if (!tozaEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tozaEmail)) {
    return {
      ok: false,
      xato: "To'g'ri email manzilini kiriting.",
      status: 400,
    };
  }

  if (parol.length < 6) {
    return {
      ok: false,
      xato: "Parol kamida 6 ta belgidan iborat bo'lishi kerak.",
      status: 400,
    };
  }

  const rol: "admin" | "oqituvchi" = isAdminEmail(tozaEmail)
    ? "admin"
    : "oqituvchi";

  if (isSupabaseConfigured()) {
    const adminClient = getSupabaseServerClient();
    const anon = getSupabaseAnonClient();
    if (!adminClient || !anon) {
      return {
        ok: false,
        xato: "Supabase autentifikatsiya xizmatiga ulanib bo'lmadi.",
        status: 503,
      };
    }

    const { data: mavjud } = await adminClient
      .from("oqituvchilar")
      .select("id")
      .eq("email", tozaEmail)
      .maybeSingle();

    if (mavjud) {
      return {
        ok: false,
        xato: "Bu email bilan akkaunt allaqachon mavjud. Kirish bo'limidan kiring.",
        status: 409,
      };
    }

    const { data: authData, error: authErr } =
      await adminClient.auth.admin.createUser({
        email: tozaEmail,
        password: parol,
        email_confirm: true,
        user_metadata: { ism: tozaIsm, rol },
      });

    if (authErr || !authData.user) {
      const msg = authErr?.message ?? "";
      if (msg.toLowerCase().includes("already")) {
        return {
          ok: false,
          xato: "Bu email bilan akkaunt allaqachon mavjud. Kirish bo'limidan kiring.",
          status: 409,
        };
      }
      return {
        ok: false,
        xato: msg || "Akkaunt yaratib bo'lmadi. Qayta urinib ko'ring.",
        status: 400,
      };
    }

    const { data: qator, error: dbErr } = await adminClient
      .from("oqituvchilar")
      .insert({
        auth_user_id: authData.user.id,
        ism: tozaIsm,
        email: tozaEmail,
        rol,
        faol: true,
      })
      .select("id, auth_user_id, ism, email, telefon, rol, faol, yaratilgan_vaqt")
      .single();

    if (dbErr || !qator) {
      await adminClient.auth.admin.deleteUser(authData.user.id).catch(() => {});
      return {
        ok: false,
        xato: "Foydalanuvchi profilini saqlab bo'lmadi.",
        status: 500,
      };
    }

    const { data: signInData, error: signInErr } =
      await anon.auth.signInWithPassword({
        email: tozaEmail,
        password: parol,
      });

    if (signInErr || !signInData.session) {
      return {
        ok: false,
        xato: "Akkaunt yaratildi, lekin avtomatik kirib bo'lmadi. Kirish bo'limidan kiring.",
        status: 201,
      };
    }

    return {
      ok: true,
      sessiya: {
        oqituvchi: qator as Oqituvchi,
        accessToken: signInData.session.access_token,
        refreshToken: signInData.session.refresh_token,
        manba: "supabase",
      },
    };
  }

  // Sinov rejimi (Supabase ulanmagan holatda)
  const royxat = getSinovOqituvchilar();
  if (royxat.some((o) => o.email?.toLowerCase() === tozaEmail)) {
    return {
      ok: false,
      xato: "Bu email bilan akkaunt allaqachon mavjud. Kirish bo'limidan kiring.",
      status: 409,
    };
  }

  const yangi: SinovOqituvchi = {
    id: `demo-user-${Date.now()}`,
    auth_user_id: `demo-auth-${Date.now()}`,
    ism: tozaIsm,
    email: tozaEmail,
    telefon: null,
    rol,
    faol: true,
    yaratilgan_vaqt: new Date().toISOString(),
    parol,
  };
  royxat.push(yangi);

  const { parol: _p, ...oqituvchi } = yangi;
  void _p;
  return {
    ok: true,
    sessiya: {
      oqituvchi,
      accessToken: null,
      manba: "sinov",
    },
    demoToken: demoTokenImzola(oqituvchi.id),
  };
}

export async function oqituvchiKirish({
  login,
  parol,
}: {
  login: string;
  parol: string;
}): Promise<
  | {
      ok: true;
      sessiya: JoriySessiya;
      demoToken?: string;
    }
  | {
      ok: false;
      xato: string;
      status: number;
    }
> {
  const tozaLogin = login.trim();
  const emailmi = tozaLogin.includes("@");

  if (isSupabaseConfigured()) {
    const anon = getSupabaseAnonClient();
    if (!anon) {
      return {
        ok: false,
        xato: "Supabase autentifikatsiya xizmatiga ulanib bo'lmadi.",
        status: 503,
      };
    }

    const credentials = emailmi
      ? { email: tozaLogin.toLowerCase(), password: parol }
      : { phone: telefonNormallashtir(tozaLogin), password: parol };

    const { data, error } = await anon.auth.signInWithPassword(credentials);

    if (error || !data.session || !data.user) {
      return {
        ok: false,
        xato: "Email/telefon yoki parol noto'g'ri.",
        status: 401,
      };
    }

    const oqituvchi = await supabaseOqituvchiTopish({
      authUserId: data.user.id,
      email: data.user.email,
      telefon: data.user.phone,
    });

    if (!oqituvchi) {
      return {
        ok: false,
        xato: "Sizning akkauntingiz o'qituvchilar ro'yxatida topilmadi. Administratorga murojaat qiling.",
        status: 403,
      };
    }

    if (!oqituvchi.faol) {
      return {
        ok: false,
        xato: "Akkauntingiz vaqtincha bloklangan. Administratorga murojaat qiling.",
        status: 403,
      };
    }

    return {
      ok: true,
      sessiya: {
        oqituvchi,
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        manba: "supabase",
      },
    };
  }

  // Supabase sozlanmagan lokal sinov rejimi
  const normTel = telefonNormallashtir(tozaLogin);
  const topildi = getSinovOqituvchilar().find((o) => {
    const loginMos = emailmi
      ? o.email?.toLowerCase() === tozaLogin.toLowerCase()
      : o.telefon === normTel;
    return loginMos && o.parol === parol;
  });

  if (!topildi) {
    return {
      ok: false,
      xato: "Email/telefon yoki parol noto'g'ri.",
      status: 401,
    };
  }

  if (!topildi.faol) {
    return {
      ok: false,
      xato: "Akkauntingiz faol emas.",
      status: 403,
    };
  }

  const { parol: _parol, ...oqituvchi } = topildi;
  void _parol;

  return {
    ok: true,
    sessiya: {
      oqituvchi,
      accessToken: null,
      manba: "sinov",
    },
    demoToken: demoTokenImzola(oqituvchi.id),
  };
}

export async function getJoriySessiya(): Promise<JoriySessiya | null> {
  const cookieStore = await cookies();

  if (isSupabaseConfigured()) {
    const accessToken = cookieStore.get(COOKIE_ACCESS_TOKEN)?.value;
    const refreshToken = cookieStore.get(COOKIE_REFRESH_TOKEN)?.value;

    if (!accessToken && !refreshToken) return null;

    const anon = getSupabaseAnonClient();
    if (!anon) return null;

    let joriyAccess = accessToken ?? "";
    let joriyUser: { id: string; email?: string; phone?: string } | null = null;

    if (joriyAccess) {
      const { data, error } = await anon.auth.getUser(joriyAccess);
      if (!error && data.user) {
        joriyUser = {
          id: data.user.id,
          email: data.user.email,
          phone: data.user.phone,
        };
      }
    }

    if (!joriyUser && refreshToken) {
      const { data, error } = await anon.auth.refreshSession({
        refresh_token: refreshToken,
      });
      if (!error && data.session && data.user) {
        joriyAccess = data.session.access_token;
        joriyUser = {
          id: data.user.id,
          email: data.user.email,
          phone: data.user.phone,
        };
      }
    }

    if (!joriyUser || !joriyAccess) return null;

    const oqituvchi = await supabaseOqituvchiTopish({
      authUserId: joriyUser.id,
      email: joriyUser.email,
      telefon: joriyUser.phone,
    });

    if (!oqituvchi || !oqituvchi.faol) return null;

    return {
      oqituvchi,
      accessToken: joriyAccess,
      manba: "supabase",
    };
  }

  // Lokal sinov rejimi
  const demoCookie = cookieStore.get(COOKIE_DEMO_SESSION)?.value;
  if (!demoCookie) return null;

  const oqituvchi = demoTokenTekshir(demoCookie);
  if (!oqituvchi) return null;

  return {
    oqituvchi,
    accessToken: null,
    manba: "sinov",
  };
}

export async function getAdminSessiya(): Promise<JoriySessiya | null> {
  const sessiya = await getJoriySessiya();
  if (!sessiya) return null;
  if (sessiya.oqituvchi.rol !== "admin" || !sessiya.oqituvchi.faol) {
    return null;
  }
  return sessiya;
}

export function sessiyaCookieQoyish(
  response: NextResponse,
  {
    accessToken,
    refreshToken,
    demoToken,
  }: {
    accessToken?: string | null;
    refreshToken?: string | null;
    demoToken?: string | null;
  }
) {
  const isProd = process.env.NODE_ENV === "production";
  const baseOptions = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isProd,
    path: "/",
  };

  if (accessToken) {
    response.cookies.set(COOKIE_ACCESS_TOKEN, accessToken, {
      ...baseOptions,
      maxAge: 60 * 60 * 24 * 7, // 7 kun
    });
  }
  if (refreshToken) {
    response.cookies.set(COOKIE_REFRESH_TOKEN, refreshToken, {
      ...baseOptions,
      maxAge: 60 * 60 * 24 * 30, // 30 kun
    });
  }
  if (demoToken) {
    response.cookies.set(COOKIE_DEMO_SESSION, demoToken, {
      ...baseOptions,
      maxAge: 60 * 60 * 24 * 7,
    });
  }
}

export function sessiyaCookieTozalash(response: NextResponse) {
  const expired = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
  response.cookies.set(COOKIE_ACCESS_TOKEN, "", expired);
  response.cookies.set(COOKIE_REFRESH_TOKEN, "", expired);
  response.cookies.set(COOKIE_DEMO_SESSION, "", expired);
}
