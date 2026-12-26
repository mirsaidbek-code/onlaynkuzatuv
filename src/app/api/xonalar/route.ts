import { NextResponse } from "next/server";
import {
  xonalarRoyxatiniOlish,
  yangiXonaYaratish,
} from "@/lib/supabase";
import type { XonaTuri } from "@/lib/types";

export async function GET() {
  try {
    const natija = await xonalarRoyxatiniOlish();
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
    const body = (await request.json()) as {
      nomi?: unknown;
      turi?: unknown;
    };

    const nomi = typeof body.nomi === "string" ? body.nomi.trim() : "";
    const turi = body.turi === "imtihon" ? "imtihon" : body.turi === "dars" ? "dars" : null;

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

    const { xona, manba } = await yangiXonaYaratish(nomi, turi as XonaTuri);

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
