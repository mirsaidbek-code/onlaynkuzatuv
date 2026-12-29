import { NextResponse } from "next/server";
import { getJoriySessiya, getSupabaseUserClient } from "@/lib/auth";
import {
  xonaHolatiniYangilash,
  xonaHolatOtishiMumkinmi,
  xonaniKodBoyichaOlish,
} from "@/lib/supabase";
import type { XonaHolat } from "@/lib/types";

const RUHSAT_HOLATLAR: readonly XonaHolat[] = [
  "yaratildi",
  "kutilmoqda",
  "faol",
  "yakunlandi",
  "yozuv_tayyor",
  "muddati_otdi",
];

export async function PATCH(
  request: Request,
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
    const body = (await request.json()) as { holat?: unknown };
    const yangiHolat =
      typeof body.holat === "string" &&
      RUHSAT_HOLATLAR.includes(body.holat as XonaHolat)
        ? (body.holat as XonaHolat)
        : null;

    if (!yangiHolat) {
      return NextResponse.json(
        { xato: "Noto'g'ri xona holati." },
        { status: 400 }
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
        { status: 404 }
      );
    }

    if (!xonaHolatOtishiMumkinmi(xona.holat, yangiHolat)) {
      return NextResponse.json(
        {
          xato: `Xona holatini "${xona.holat}" dan "${yangiHolat}" ga o'tkazib bo'lmaydi.`,
        },
        { status: 409 }
      );
    }

    await xonaHolatiniYangilash(xona.id, yangiHolat, kontekst);

    return NextResponse.json({
      xona: {
        ...xona,
        holat: yangiHolat,
        yakunlangan_vaqt:
          yangiHolat === "yakunlandi" || yangiHolat === "yozuv_tayyor"
            ? new Date().toISOString()
            : xona.yakunlangan_vaqt,
      },
    });
  } catch (err) {
    console.error("PATCH /api/xonalar/[kod]/holat xatosi:", err);
    return NextResponse.json(
      { xato: "Xona holatini yangilab bo'lmadi." },
      { status: 500 }
    );
  }
}
