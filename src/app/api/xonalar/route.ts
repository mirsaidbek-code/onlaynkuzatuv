import { NextResponse } from "next/server";
import { getJoriySessiya, getSupabaseUserClient } from "@/lib/auth";
import {
  xonalarRoyxatiniOlish,
  yangiXonaYaratish,
} from "@/lib/supabase";
import type { XonaTuri } from "@/lib/types";

export async function GET() {
  try {
    const sessiya = await getJoriySessiya();
    if (!sessiya) {
      return NextResponse.json(
        { xato: "Tizimga kirish talab qilinadi." },
        { status: 401 }
      );
    }

    const supabaseClient = sessiya.accessToken
      ? getSupabaseUserClient(sessiya.accessToken)
      : null;

    const natija = await xonalarRoyxatiniOlish({
      oqituvchiId: sessiya.oqituvchi.id,
      supabaseClient,
    });
    return NextResponse.json(natija);
  } catch (err) {
    console.error("GET /api/xonalar xatosi:", err);
    return NextResponse.json(
      { xato: "Xonalar ro'yxatini yuklab bo'lmadi." },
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
      nomi?: unknown;
      turi?: unknown;
    };

    const nomi = typeof body.nomi === "string" ? body.nomi.trim() : "";
    const turi =
      body.turi === "imtihon"
        ? "imtihon"
        : body.turi === "dars"
          ? "dars"
          : null;

    if (nomi.length < 2) {
      return NextResponse.json(
        { xato: "Xona nomi kamida 2 ta belgidan iborat bo'lishi kerak." },
        { status: 400 }
      );
    }

    if (!turi) {
      return NextResponse.json(
        { xato: "Xona turi 'dars' yoki 'imtihon' bo'lishi kerak." },
        { status: 400 }
      );
    }

    const supabaseClient = sessiya.accessToken
      ? getSupabaseUserClient(sessiya.accessToken)
      : null;

    const { xona, manba } = await yangiXonaYaratish(nomi, turi as XonaTuri, {
      oqituvchiId: sessiya.oqituvchi.id,
      supabaseClient,
    });

    return NextResponse.json(
      {
        xona,
        manba,
        havola: `/xona/${xona.kod}`,
        panel: `/panel/${xona.kod}`,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/xonalar xatosi:", err);
    return NextResponse.json(
      { xato: "Xona yaratishda kutilmagan xato yuz berdi." },
      { status: 500 }
    );
  }
}
