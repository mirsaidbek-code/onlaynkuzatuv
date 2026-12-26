import { NextResponse } from "next/server";
import { isLiveKitConfigured, liveKitTokenYarat } from "@/lib/livekit";
import { xonaniKodBoyichaOlish } from "@/lib/supabase";
import type { FoydalanuvchiRoli } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      kod?: unknown;
      ism?: unknown;
      rol?: unknown;
    };

    const kod = typeof body.kod === "string" ? body.kod.trim().toLowerCase() : "";
    const ism = typeof body.ism === "string" ? body.ism.trim() : "";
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

    if (ism.length < 2) {
      return NextResponse.json(
        { xato: "Ism kamida 2 ta belgidan iborat bo'lishi kerak." },
        { status: 400 }
      );
    }

    if (!rol) {
      return NextResponse.json(
        { xato: "Rol 'oqituvchi' yoki 'oquvchi' bo'lishi kerak." },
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
      rol,
    });

    return NextResponse.json({
      token,
      url,
      identity,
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
