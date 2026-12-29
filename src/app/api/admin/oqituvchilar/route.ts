import { NextResponse, type NextRequest } from "next/server";
import {
  getAdminSessiya,
  getSinovOqituvchilar,
  isSupabaseServiceRoleConfigured,
  telefonNormallashtir,
} from "@/lib/auth";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase";
import type { Oqituvchi, OqituvchiRoli } from "@/lib/types";

export const dynamic = "force-dynamic";

function parolsiz(oqituvchi: Oqituvchi & { parol?: string }): Oqituvchi {
  const { parol: _parol, ...toza } = oqituvchi;
  void _parol;
  return toza;
}

export async function GET(request: NextRequest) {
  const sessiya = await getAdminSessiya();
  if (!sessiya) {
    return NextResponse.json(
      { xato: "Faqat texnik admin ushbu bo'limga kira oladi." },
      { status: 403 }
    );
  }

  const qidiruv =
    request.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";
  const holatFiltr = request.nextUrl.searchParams.get("holat") ?? "barchasi";

  if (isSupabaseConfigured()) {
    const adminClient = getSupabaseServerClient();
    if (!adminClient) {
      return NextResponse.json(
        { xato: "Ma'lumotlar bazasiga ulanib bo'lmadi." },
        { status: 503 }
      );
    }

    const { data, error } = await adminClient
      .from("oqituvchilar")
      .select(
        "id, auth_user_id, ism, email, telefon, rol, faol, yaratilgan_vaqt"
      )
      .order("yaratilgan_vaqt", { ascending: false });

    if (error) {
      return NextResponse.json(
        { xato: "O'qituvchilar ro'yxatini yuklab bo'lmadi." },
        { status: 500 }
      );
    }

    const filtrlangan = ((data ?? []) as Oqituvchi[]).filter((o) => {
      if (holatFiltr === "faol" && !o.faol) return false;
      if (holatFiltr === "bloklangan" && o.faol) return false;
      if (qidiruv) {
        const mos =
          o.ism.toLowerCase().includes(qidiruv) ||
          (o.email?.toLowerCase().includes(qidiruv) ?? false) ||
          (o.telefon?.toLowerCase().includes(qidiruv) ?? false);
        if (!mos) return false;
      }
      return true;
    });

    return NextResponse.json({
      oqituvchilar: filtrlangan,
      manba: "supabase",
    });
  }

  const sinov = getSinovOqituvchilar()
    .map(parolsiz)
    .filter((o) => {
      if (holatFiltr === "faol" && !o.faol) return false;
      if (holatFiltr === "bloklangan" && o.faol) return false;
      if (qidiruv) {
        const mos =
          o.ism.toLowerCase().includes(qidiruv) ||
          (o.email?.toLowerCase().includes(qidiruv) ?? false) ||
          (o.telefon?.toLowerCase().includes(qidiruv) ?? false);
        if (!mos) return false;
      }
      return true;
    });

  return NextResponse.json({
    oqituvchilar: sinov,
    manba: "sinov",
  });
}

export async function POST(request: NextRequest) {
  const sessiya = await getAdminSessiya();
  if (!sessiya) {
    return NextResponse.json(
      { xato: "Faqat texnik admin yangi o'qituvchi qo'sha oladi." },
      { status: 403 }
    );
  }

  let body: {
    ism?: string;
    email?: string;
    telefon?: string;
    parol?: string;
    rol?: OqituvchiRoli;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { xato: "So'rov ma'lumoti noto'g'ri formatda." },
      { status: 400 }
    );
  }

  const ism = body.ism?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() || null;
  const telefonXom = body.telefon?.trim() ?? "";
  const telefon = telefonXom ? telefonNormallashtir(telefonXom) : null;
  const parol = body.parol ?? "";
  const rol: OqituvchiRoli = body.rol === "admin" ? "admin" : "oqituvchi";

  if (ism.length < 2) {
    return NextResponse.json(
      { xato: "O'qituvchi ismi kamida 2 ta belgidan iborat bo'lishi kerak." },
      { status: 400 }
    );
  }

  if (!email && !telefon) {
    return NextResponse.json(
      { xato: "Email yoki telefon raqamidan kamida bittasini kiriting." },
      { status: 400 }
    );
  }

  if (email && !email.includes("@")) {
    return NextResponse.json(
      { xato: "Email manzili noto'g'ri kiritilgan." },
      { status: 400 }
    );
  }

  if (parol.length < 6) {
    return NextResponse.json(
      { xato: "Boshlang'ich parol kamida 6 ta belgidan iborat bo'lishi kerak." },
      { status: 400 }
    );
  }

  if (isSupabaseConfigured()) {
    if (!isSupabaseServiceRoleConfigured()) {
      return NextResponse.json(
        {
          xato: "Yangi o'qituvchi yaratish uchun SUPABASE_SERVICE_ROLE_KEY sozlanishi kerak.",
        },
        { status: 503 }
      );
    }

    const adminClient = getSupabaseServerClient();
    if (!adminClient) {
      return NextResponse.json(
        { xato: "Supabase admin klientiga ulanib bo'lmadi." },
        { status: 503 }
      );
    }

    const { data: authData, error: authError } =
      await adminClient.auth.admin.createUser({
        ...(email ? { email, email_confirm: true } : {}),
        ...(telefon ? { phone: telefon, phone_confirm: true } : {}),
        password: parol,
        user_metadata: { ism, rol },
      });

    if (authError || !authData.user) {
      const xabar = authError?.message?.toLowerCase().includes("already")
        ? "Bu email yoki telefon bilan akkaunt allaqachon mavjud."
        : authError?.message || "Supabase Auth akkauntini yaratib bo'lmadi.";
      return NextResponse.json({ xato: xabar }, { status: 409 });
    }

    const { data: inserted, error: insertError } = await adminClient
      .from("oqituvchilar")
      .insert({
        auth_user_id: authData.user.id,
        ism,
        email,
        telefon,
        rol,
        faol: true,
      })
      .select(
        "id, auth_user_id, ism, email, telefon, rol, faol, yaratilgan_vaqt"
      )
      .single();

    if (insertError || !inserted) {
      await adminClient.auth.admin.deleteUser(authData.user.id);
      return NextResponse.json(
        {
          xato: "O'qituvchi jadvaliga saqlashda xato yuz berdi. Email yoki telefon takrorlanmaganini tekshiring.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { oqituvchi: inserted as Oqituvchi, manba: "supabase" },
      { status: 201 }
    );
  }

  // Lokal sinov rejimi
  const royxat = getSinovOqituvchilar();
  const takror = royxat.find(
    (o) =>
      (email && o.email?.toLowerCase() === email) ||
      (telefon && o.telefon === telefon)
  );
  if (takror) {
    return NextResponse.json(
      { xato: "Bu email yoki telefon raqami allaqachon ro'yxatda bor." },
      { status: 409 }
    );
  }

  const yangi = {
    id: `demo-oqituvchi-${Date.now()}`,
    auth_user_id: `demo-auth-${Date.now()}`,
    ism,
    email,
    telefon,
    rol,
    faol: true,
    yaratilgan_vaqt: new Date().toISOString(),
    parol,
  };
  royxat.unshift(yangi);

  return NextResponse.json(
    { oqituvchi: parolsiz(yangi), manba: "sinov" },
    { status: 201 }
  );
}
