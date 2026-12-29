import { NextResponse, type NextRequest } from "next/server";
import type { DiagnostikaManba } from "@/lib/monitoring";

const RUXSAT_MANBALAR: readonly DiagnostikaManba[] = [
  "livekit_ulanish",
  "video_yuklash",
  "video_yozuv",
  "brauzer_xato",
  "boshqa",
];

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      manba?: string;
      xabar?: string;
      xonaKod?: string;
      sahifa?: string;
      tafsilot?: Record<string, unknown>;
    };

    const manba: DiagnostikaManba = RUXSAT_MANBALAR.includes(
      body.manba as DiagnostikaManba
    )
      ? (body.manba as DiagnostikaManba)
      : "boshqa";

    const xabar =
      typeof body.xabar === "string" && body.xabar.trim()
        ? body.xabar.trim().slice(0, 500)
        : "Noma'lum klient xatosi";

    const userAgent = (request.headers.get("user-agent") ?? "").slice(0, 180);

    console.error(
      JSON.stringify({
        turi: "klient_diagnostika_xato",
        daraja: "error",
        manba,
        xabar,
        xonaKod:
          typeof body.xonaKod === "string"
            ? body.xonaKod.slice(0, 64)
            : undefined,
        sahifa:
          typeof body.sahifa === "string"
            ? body.sahifa.slice(0, 120)
            : undefined,
        tafsilot:
          body.tafsilot && typeof body.tafsilot === "object"
            ? body.tafsilot
            : undefined,
        userAgent,
        vaqt: new Date().toISOString(),
      })
    );

    return NextResponse.json({ qayd_etildi: true }, { status: 202 });
  } catch {
    return NextResponse.json(
      { xato: "Noto'g'ri diagnostika so'rovi." },
      { status: 400 }
    );
  }
}
