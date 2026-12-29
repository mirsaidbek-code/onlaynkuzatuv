import { NextResponse } from "next/server";
import { getJoriySessiya, getSupabaseUserClient } from "@/lib/auth";
import { isLiveKitConfigured, liveKitTokenYarat } from "@/lib/livekit";
import {
  ishtirokchiQoshish,
  xonaniKodBoyichaOlish,
} from "@/lib/supabase";
import type { FoydalanuvchiRoli } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      kod?: unknown;
      ism?: unknown;
      rol?: unknown;
      rozilik?: unknown;
      qurilmaTuri?: unknown;
    };

    const kod =
      typeof body.kod === "string" ? body.kod.trim().toLowerCase() : "";
    const rol: FoydalanuvchiRoli | null =
      body.rol === "oqituvchi"
        ? "oqituvchi"
        : body.rol === "oquvchi"
          ? "oquvchi"
          : null;

    if (!kod) {
      return NextResponse.json(
        { xato: "Xona kodi kiritilmagan." },
        { status: 400 }
      );
    }

    if (!rol) {
      return NextResponse.json(
        { xato: "Rol 'oqituvchi' yoki 'oquvchi' bo'lishi kerak." },
        { status: 400 }
      );
    }

    // 1. O'qituvchi roli uchun tizimga kirish va xona egaligini majburiy tekshirish
    if (rol === "oqituvchi") {
      const sessiya = await getJoriySessiya();
      if (!sessiya) {
        return NextResponse.json(
          { xato: "O'qituvchi sifatida ulanish uchun tizimga kiring." },
          { status: 401 }
        );
      }

      const supabaseClient = sessiya.accessToken
        ? getSupabaseUserClient(sessiya.accessToken)
        : null;

      const xona = await xonaniKodBoyichaOlish(kod, {
        oqituvchiId: sessiya.oqituvchi.id,
        supabaseClient,
      });

      if (!xona) {
        return NextResponse.json(
          { xato: "Xona topilmadi yoki sizga tegishli emas." },
          { status: 403 }
        );
      }

      if (xona.holat === "yakunlandi" || xona.holat === "muddati_otdi") {
        return NextResponse.json(
          { xato: "Bu xona yakunlangan." },
          { status: 410 }
        );
      }

      if (!isLiveKitConfigured()) {
        return NextResponse.json(
          {
            xato: "LiveKit Cloud sozlanmagan. .env.local fayliga NEXT_PUBLIC_LIVEKIT_URL, LIVEKIT_API_KEY va LIVEKIT_API_SECRET qiymatlarini kiriting.",
            livekitSozlanmagan: true,
          },
          { status: 503 }
        );
      }

      const { token, identity, url } = await liveKitTokenYarat({
        xonaKodi: xona.kod,
        ism: sessiya.oqituvchi.ism,
        rol: "oqituvchi",
      });

      return NextResponse.json({
        token,
        url,
        identity,
        rol: "oqituvchi",
        xona,
      });
    }

    // 2. O'quvchi roli uchun ism va majburiy rozilikni tekshirish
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

    if (xona.holat === "yakunlandi" || xona.holat === "muddati_otdi") {
      return NextResponse.json(
        { xato: "Bu xona yakunlangan." },
        { status: 410 }
      );
    }

    if (!isLiveKitConfigured()) {
      return NextResponse.json(
        {
          xato: "LiveKit Cloud sozlanmagan. .env.local fayliga NEXT_PUBLIC_LIVEKIT_URL, LIVEKIT_API_KEY va LIVEKIT_API_SECRET qiymatlarini kiriting.",
          livekitSozlanmagan: true,
        },
        { status: 503 }
      );
    }

    const { token, identity, url } = await liveKitTokenYarat({
      xonaKodi: xona.kod,
      ism,
      rol: "oquvchi",
    });

    const rozilikVaqti = new Date().toISOString();
    const { ishtirokchi } = await ishtirokchiQoshish({
      xona_id: xona.id,
      ism,
      livekit_identity: identity,
      rozilik_berdi: true,
      rozilik_vaqti: rozilikVaqti,
      qurilma_turi: qurilmaTuri,
    });

    return NextResponse.json({
      token,
      url,
      identity,
      rol: "oquvchi",
      ishtirokchiId: ishtirokchi.id,
      rozilikVaqti,
      xona,
    });
  } catch (err) {
    console.error("POST /api/livekit/token xatosi:", err);
    return NextResponse.json(
      { xato: "Xonaga ulanish tokenini yaratib bo'lmadi." },
      { status: 500 }
    );
  }
}
