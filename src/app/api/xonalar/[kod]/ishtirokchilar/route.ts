import { NextResponse } from "next/server";
import { getJoriySessiya, getSupabaseUserClient } from "@/lib/auth";
import {
  COOKIE_DEMO_ISHTIROKCHILAR,
  getCookieDemoIshtirokchilar,
  ishtirokchilarRoyxatiniOlish,
  ishtirokchiQoshish,
  xonaHolatiniYangilash,
  xonaniKodBoyichaOlish,
  xonaYopilganmi,
} from "@/lib/supabase";

export async function GET(
  _request: Request,
  context: { params: Promise<{ kod: string }> }
) {
  try {
    const sessiya = await getJoriySessiya();
    if (!sessiya) {
      return NextResponse.json(
        { xato: "Tizimga kirish talab qilinadi." },
        { status: 401 }
      );
    }

    const { kod } = await context.params;
    const supabaseClient = sessiya.accessToken
      ? getSupabaseUserClient(sessiya.accessToken)
      : null;
    const kontekst = {
      oqituvchiId: sessiya.oqituvchi.id,
      supabaseClient,
    };

    const xona = await xonaniKodBoyichaOlish(kod, kontekst);
    if (!xona) {
      return NextResponse.json(
        { xato: "Xona topilmadi yoki sizga tegishli emas." },
        { status: 404 }
      );
    }

    const ishtirokchilar = await ishtirokchilarRoyxatiniOlish(xona.id, kontekst);
    return NextResponse.json({ ishtirokchilar, xonaHolat: xona.holat });
  } catch (err) {
    console.error("GET /api/xonalar/[kod]/ishtirokchilar xatosi:", err);
    return NextResponse.json(
      { xato: "Ishtirokchilar ro'yxatini yuklab bo'lmadi." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ kod: string }> }
) {
  try {
    const { kod } = await context.params;
    const body = (await request.json()) as {
      ism?: unknown;
      rozilik?: unknown;
      qurilmaTuri?: unknown;
    };

    const ism = typeof body.ism === "string" ? body.ism.trim() : "";
    const rozilik = body.rozilik === true;
    const qurilmaTuri =
      body.qurilmaTuri === "telefon" ? "telefon" : "noutbuk";

    if (ism.length < 2) {
      return NextResponse.json(
        { xato: "Ism kamida 2 ta belgidan iborat bo'lishi kerak." },
        { status: 400 }
      );
    }

    if (!rozilik) {
      return NextResponse.json(
        {
          xato: "Kirish uchun \"Kamera, ekran kuzatiladi va video yoziladi\" rozilik katakchasini belgilash majburiy.",
        },
        { status: 400 }
      );
    }

    const xona = await xonaniKodBoyichaOlish(kod);
    if (!xona) {
      return NextResponse.json(
        { xato: "Xona topilmadi yoki yopilgan." },
        { status: 404 }
      );
    }

    if (xonaYopilganmi(xona.holat)) {
      return NextResponse.json(
        { xato: "Bu xona yakunlangan. Qayta kirish bloklangan." },
        { status: 410 }
      );
    }

    if (xona.holat === "yaratildi") {
      await xonaHolatiniYangilash(xona.id, "kutilmoqda");
    }

    const suffix = Math.random().toString(36).slice(2, 8);
    const livekitIdentity = `oquvchi-${suffix}`;
    const rozilikVaqti = new Date().toISOString();

    const { ishtirokchi, manba } = await ishtirokchiQoshish({
      xona_id: xona.id,
      ism,
      livekit_identity: livekitIdentity,
      rozilik_berdi: true,
      rozilik_vaqti: rozilikVaqti,
      qurilma_turi: qurilmaTuri,
      holat: "qabul_qilindi",
    });

    const javob = NextResponse.json(
      {
        ishtirokchi,
        xonaHolat: xona.holat === "yaratildi" ? "kutilmoqda" : xona.holat,
      },
      { status: 201 }
    );

    if (manba === "sinov") {
      const avvalgi = await getCookieDemoIshtirokchilar();
      const yangilangan = [
        ishtirokchi,
        ...avvalgi.filter((item) => item.id !== ishtirokchi.id),
      ].slice(0, 10);

      javob.cookies.set(
        COOKIE_DEMO_ISHTIROKCHILAR,
        JSON.stringify(yangilangan),
        {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: 60 * 60 * 12,
        }
      );
    }

    return javob;
  } catch (err) {
    console.error("POST /api/xonalar/[kod]/ishtirokchilar xatosi:", err);
    return NextResponse.json(
      { xato: "Kutish ro'yxatiga qo'shib bo'lmadi." },
      { status: 500 }
    );
  }
}
