import { NextResponse } from "next/server";
import { isR2Configured, yuklabOlishHavolasiYarat } from "@/lib/r2";
import { yozuvniIdBoyichaOlish } from "@/lib/supabase";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const yozuv = await yozuvniIdBoyichaOlish(id);

    if (!yozuv) {
      return NextResponse.json(
        { xato: "Video yozuv topilmadi." },
        { status: 404 }
      );
    }

    const muddatiOtdi =
      yozuv.holat === "muddati_otdi" ||
      new Date(yozuv.muddati_tugash_vaqti).getTime() < Date.now();

    if (muddatiOtdi) {
      return NextResponse.json(
        { xato: "Bu yozuvning 30 kunlik saqlash muddati tugagan." },
        { status: 410 }
      );
    }

    if (!isR2Configured()) {
      return NextResponse.json(
        {
          xato: "Cloudflare R2 sozlanmagan. Videoni yuklab olish uchun .env.local faylida R2 kalitlarini kiriting.",
          kod: "R2_SOZLANMAGAN",
        },
        { status: 503 }
      );
    }

    const downloadUrl = await yuklabOlishHavolasiYarat({
      faylKaliti: yozuv.fayl_kaliti,
      faylNomi: yozuv.fayl_nomi,
      muddatSoniya: 300,
    });

    const url = new URL(request.url);
    if (url.searchParams.get("redirect") === "1") {
      return NextResponse.redirect(downloadUrl);
    }

    return NextResponse.json({
      downloadUrl,
      faylNomi: yozuv.fayl_nomi,
      muddatSoniya: 300,
    });
  } catch (err) {
    console.error("GET /api/yozuvlar/[id]/download xatosi:", err);
    return NextResponse.json(
      { xato: "Yuklab olish havolasini yaratishda xato yuz berdi." },
      { status: 500 }
    );
  }
}
