import { NextResponse } from "next/server";
import { getJoriySessiya, getSupabaseUserClient } from "@/lib/auth";
import {
  hodisaQoshish,
  hodisalarRoyxatiniOlish,
  ishtirokchiniIdBoyichaOlish,
  xonaniKodBoyichaOlish,
  xonaYopilganmi,
} from "@/lib/supabase";
import type { HodisaTuri } from "@/lib/types";

const HODISA_TURLARI: readonly HodisaTuri[] = [
  "kamera_ochdi",
  "ekran_ochdi",
  "oyna_almashdi",
  "internet_uzildi",
  "chiqarildi",
];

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

    const hodisalar = await hodisalarRoyxatiniOlish(xona.id, kontekst);
    return NextResponse.json({ hodisalar });
  } catch (err) {
    console.error("GET /api/xonalar/[kod]/hodisalar xatosi:", err);
    return NextResponse.json(
      { xato: "Hodisalar jurnalini yuklab bo'lmadi." },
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
      ishtirokchiId?: unknown;
      ishtirokchiIsmi?: unknown;
      turi?: unknown;
      tafsilot?: unknown;
    };

    const turi =
      typeof body.turi === "string" &&
      HODISA_TURLARI.includes(body.turi as HodisaTuri)
        ? (body.turi as HodisaTuri)
        : null;

    if (!turi) {
      return NextResponse.json(
        { xato: "Noto'g'ri hodisa turi." },
        { status: 400 }
      );
    }

    const xona = await xonaniKodBoyichaOlish(kod);
    if (!xona) {
      return NextResponse.json(
        { xato: "Xona topilmadi." },
        { status: 404 }
      );
    }

    if (xonaYopilganmi(xona.holat)) {
      return NextResponse.json(
        { xato: "Yopilgan xonaga hodisa yozilmaydi." },
        { status: 410 }
      );
    }

    const ishtirokchiId =
      typeof body.ishtirokchiId === "string" && body.ishtirokchiId.trim()
        ? body.ishtirokchiId.trim()
        : null;

    let ishtirokchiIsmi =
      typeof body.ishtirokchiIsmi === "string" ? body.ishtirokchiIsmi.trim() : "";

    if (ishtirokchiId) {
      const topildi = await ishtirokchiniIdBoyichaOlish(ishtirokchiId);
      if (!topildi || topildi.xona_id !== xona.id) {
        return NextResponse.json(
          { xato: "Ishtirokchi bu xonada topilmadi." },
          { status: 403 }
        );
      }
      ishtirokchiIsmi = topildi.ism;
    } else {
      // ishtirokchiId bo'lmasa faqat autentifikatsiya qilingan o'qituvchi yozishi mumkin
      const sessiya = await getJoriySessiya();
      if (!sessiya || xona.oqituvchi_id !== sessiya.oqituvchi.id) {
        return NextResponse.json(
          { xato: "Ruxsat yo'q." },
          { status: 401 }
        );
      }
    }

    if (!ishtirokchiIsmi) {
      ishtirokchiIsmi = "Noma'lum o'quvchi";
    }

    const tafsilot =
      typeof body.tafsilot === "string" && body.tafsilot.trim()
        ? body.tafsilot.trim().slice(0, 240)
        : null;

    const { hodisa } = await hodisaQoshish({
      xona_id: xona.id,
      ishtirokchi_id: ishtirokchiId,
      ishtirokchi_ismi: ishtirokchiIsmi,
      turi,
      tafsilot,
    });

    return NextResponse.json({ hodisa }, { status: 201 });
  } catch (err) {
    console.error("POST /api/xonalar/[kod]/hodisalar xatosi:", err);
    return NextResponse.json(
      { xato: "Hodisani saqlab bo'lmadi." },
      { status: 500 }
    );
  }
}
