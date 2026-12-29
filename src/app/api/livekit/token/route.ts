import { NextResponse } from "next/server";
import { getJoriySessiya, getSupabaseUserClient } from "@/lib/auth";
import { isLiveKitConfigured, liveKitTokenYarat } from "@/lib/livekit";
import {
  ishtirokchiniIdBoyichaOlish,
  xonaHolatiniYangilash,
  xonaniKodBoyichaOlish,
  xonaYopilganmi,
} from "@/lib/supabase";
import type { FoydalanuvchiRoli } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      kod?: unknown;
      ism?: unknown;
      rol?: unknown;
      rozilik?: unknown;
      ishtirokchiId?: unknown;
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
      const kontekst = {
        oqituvchiId: sessiya.oqituvchi.id,
        supabaseClient,
      };

      const xona = await xonaniKodBoyichaOlish(kod, kontekst);

      if (!xona) {
        return NextResponse.json(
          { xato: "Xona topilmadi yoki sizga tegishli emas." },
          { status: 403 }
        );
      }

      if (xonaYopilganmi(xona.holat)) {
        return NextResponse.json(
          { xato: "Bu xona yakunlangan. Qayta kirish bloklangan." },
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

      if (xona.holat === "yaratildi" || xona.holat === "kutilmoqda") {
        await xonaHolatiniYangilash(xona.id, "faol", kontekst);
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
        xona: {
          ...xona,
          holat:
            xona.holat === "yaratildi" || xona.holat === "kutilmoqda"
              ? "faol"
              : xona.holat,
        },
      });
    }

    // 2. O'quvchi roli: faqat kutish ro'yxatidan o'qituvchi QABUL QILGAN o'quvchiga token beriladi
    const ishtirokchiId =
      typeof body.ishtirokchiId === "string" ? body.ishtirokchiId.trim() : "";

    if (!ishtirokchiId) {
      return NextResponse.json(
        { xato: "Avval kutish ro'yxatiga so'rov yuboring." },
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

    const ishtirokchi = await ishtirokchiniIdBoyichaOlish(ishtirokchiId);
    if (!ishtirokchi || ishtirokchi.xona_id !== xona.id) {
      return NextResponse.json(
        { xato: "Kutish ro'yxatidagi yozuv topilmadi." },
        { status: 404 }
      );
    }

    if (!ishtirokchi.rozilik_berdi) {
      return NextResponse.json(
        {
          xato: "Kirish uchun \"Kamera, ekran kuzatiladi va video yoziladi\" rozilik katakchasini belgilash majburiy.",
        },
        { status: 400 }
      );
    }

    if (ishtirokchi.holat === "kutishda") {
      return NextResponse.json(
        { xato: "O'qituvchi tasdig'i kutilmoqda." },
        { status: 403 }
      );
    }

    if (ishtirokchi.holat === "rad_etildi") {
      return NextResponse.json(
        { xato: "O'qituvchi kirish so'rovingizni rad etdi." },
        { status: 403 }
      );
    }

    if (ishtirokchi.holat === "chiqarildi") {
      return NextResponse.json(
        { xato: "Siz o'qituvchi tomonidan xonadan chiqarildingiz." },
        { status: 403 }
      );
    }

    if (ishtirokchi.holat !== "qabul_qilindi") {
      return NextResponse.json(
        { xato: "Xonaga kirish ruxsati faol emas." },
        { status: 403 }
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
      ism: ishtirokchi.ism,
      rol: "oquvchi",
      identity: ishtirokchi.livekit_identity ?? undefined,
    });

    return NextResponse.json({
      token,
      url,
      identity,
      rol: "oquvchi",
      ishtirokchiId: ishtirokchi.id,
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
