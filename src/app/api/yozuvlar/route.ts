import { NextResponse } from "next/server";
import { getJoriySessiya, getSupabaseUserClient } from "@/lib/auth";
import {
  yangiYozuvSaqlash,
  yozuvlarRoyxatiniOlish,
} from "@/lib/supabase";
import type { XonaTuri } from "@/lib/types";

export async function GET(request: Request) {
  try {
    const sessiya = await getJoriySessiya();
    if (!sessiya) {
      return NextResponse.json(
        { xato: "Tizimga kirish talab qilinadi." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const qidiruv = searchParams.get("qidiruv") ?? undefined;
    const sanaDan = searchParams.get("sanaDan") ?? undefined;
    const sanaGacha = searchParams.get("sanaGacha") ?? undefined;
    const rawTuri = searchParams.get("turi");
    const turi: XonaTuri | "barchasi" | undefined =
      rawTuri === "dars" || rawTuri === "imtihon" ? rawTuri : "barchasi";

    const supabaseClient = sessiya.accessToken
      ? getSupabaseUserClient(sessiya.accessToken)
      : null;

    const natija = await yozuvlarRoyxatiniOlish(
      {
        oqituvchiId: sessiya.oqituvchi.id,
        supabaseClient,
      },
      {
        qidiruv,
        sanaDan,
        sanaGacha,
        turi,
      }
    );

    return NextResponse.json(natija);
  } catch (err) {
    console.error("GET /api/yozuvlar xatosi:", err);
    return NextResponse.json(
      { xato: "Video yozuvlar ro'yxatini yuklab bo'lmadi." },
      { status: 500 }
    );
  }
}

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
      faylKaliti?: unknown;
      faylNomi?: unknown;
      hajmBayt?: unknown;
      davomiylikSoniya?: unknown;
      mimeTuri?: unknown;
    };

    const xonaKod =
      typeof body.xonaKod === "string" ? body.xonaKod.trim().toLowerCase() : "";
    const faylKaliti =
      typeof body.faylKaliti === "string" ? body.faylKaliti.trim() : "";
    const faylNomi =
      typeof body.faylNomi === "string" ? body.faylNomi.trim() : "";
    const hajmBayt =
      typeof body.hajmBayt === "number" && Number.isFinite(body.hajmBayt)
        ? body.hajmBayt
        : 0;
    const davomiylikSoniya =
      typeof body.davomiylikSoniya === "number" &&
      Number.isFinite(body.davomiylikSoniya)
        ? body.davomiylikSoniya
        : 0;
    const mimeTuri =
      typeof body.mimeTuri === "string" && body.mimeTuri.trim()
        ? body.mimeTuri.trim()
        : "video/webm";

    if (!xonaKod || !faylKaliti || !faylNomi) {
      return NextResponse.json(
        {
          xato: "Yozuv ma'lumotlari to'liq emas (xonaKod, faylKaliti, faylNomi).",
        },
        { status: 400 }
      );
    }

    const supabaseClient = sessiya.accessToken
      ? getSupabaseUserClient(sessiya.accessToken)
      : null;

    const { yozuv, manba } = await yangiYozuvSaqlash(
      {
        xona_kod: xonaKod,
        fayl_kaliti: faylKaliti,
        fayl_nomi: faylNomi,
        hajm_bayt: hajmBayt,
        davomiylik_soniya: davomiylikSoniya,
        mime_turi: mimeTuri,
      },
      {
        oqituvchiId: sessiya.oqituvchi.id,
        supabaseClient,
      }
    );

    return NextResponse.json({ yozuv, manba }, { status: 201 });
  } catch (err) {
    console.error("POST /api/yozuvlar xatosi:", err);
    const xabar =
      err instanceof Error ? err.message : "Yozuvni saqlashda xato yuz berdi.";
    const status = xabar.includes("tegishli emas") ? 403 : 500;
    return NextResponse.json({ xato: xabar }, { status });
  }
}
