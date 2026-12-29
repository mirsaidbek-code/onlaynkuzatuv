import { NextResponse } from "next/server";
import { getJoriySessiya, getSupabaseUserClient } from "@/lib/auth";
import {
  isR2Configured,
  yozuvKalitiYarat,
  yuklashHavolasiYarat,
} from "@/lib/r2";
import { xonaniKodBoyichaOlish } from "@/lib/supabase";

const RUXSAT_MIME = [
  "video/webm",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/mp4",
];

export async function POST(request: Request) {
  try {
    const sessiya = await getJoriySessiya();
    if (!sessiya) {
      return NextResponse.json(
        { xato: "Tizimga kirish talab qilinadi." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      xonaKod?: unknown;
      contentType?: unknown;
      faylNomi?: unknown;
    };

    const xonaKod =
      typeof body.xonaKod === "string" ? body.xonaKod.trim().toLowerCase() : "";
    const xomContentType =
      typeof body.contentType === "string"
        ? body.contentType.trim()
        : "video/webm";
    const asosiyMime = xomContentType.split(";")[0].toLowerCase();

    if (!xonaKod) {
      return NextResponse.json(
        { xato: "Xona kodi ko'rsatilmagan." },
        { status: 400 }
      );
    }

    if (!RUXSAT_MIME.some((m) => m.startsWith(asosiyMime))) {
      return NextResponse.json(
        { xato: "Faqat WebM yoki MP4 video formati qo'llab-quvvatlanadi." },
        { status: 400 }
      );
    }

    const supabaseClient = sessiya.accessToken
      ? getSupabaseUserClient(sessiya.accessToken)
      : null;

    const xona = await xonaniKodBoyichaOlish(xonaKod, {
      oqituvchiId: sessiya.oqituvchi.id,
      supabaseClient,
    });

    if (!xona) {
      return NextResponse.json(
        { xato: "Xona topilmadi yoki sizga tegishli emas." },
        { status: 403 }
      );
    }

    if (!isR2Configured()) {
      return NextResponse.json(
        {
          xato: "Cloudflare R2 sozlanmagan. .env.local fayliga R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY va R2_BUCKET_NAME qiymatlarini kiriting.",
          kod: "R2_SOZLANMAGAN",
        },
        { status: 503 }
      );
    }

    const kengaytma = asosiyMime === "video/mp4" ? "mp4" : "webm";
    const faylKaliti = yozuvKalitiYarat(xona.kod, kengaytma);
    const sana = new Date().toISOString().slice(0, 10);
    const faylNomi =
      typeof body.faylNomi === "string" && body.faylNomi.trim()
        ? body.faylNomi.trim()
        : `${xona.kod}-${sana}.${kengaytma}`;

    const uploadUrl = await yuklashHavolasiYarat({
      faylKaliti,
      contentType: asosiyMime,
      muddatSoniya: 900,
    });

    return NextResponse.json({
      uploadUrl,
      faylKaliti,
      faylNomi,
      contentType: asosiyMime,
      muddatSoniya: 900,
    });
  } catch (err) {
    console.error("POST /api/yozuvlar/upload-url xatosi:", err);
    return NextResponse.json(
      { xato: "Yuklash havolasini yaratishda xato yuz berdi." },
      { status: 500 }
    );
  }
}
