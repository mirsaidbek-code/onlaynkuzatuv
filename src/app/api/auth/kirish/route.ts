import { NextResponse } from "next/server";
import { oqituvchiKirish, sessiyaCookieQoyish } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      login?: unknown;
      parol?: unknown;
    };

    const login = typeof body.login === "string" ? body.login.trim() : "";
    const parol = typeof body.parol === "string" ? body.parol : "";

    if (!login || !parol) {
      return NextResponse.json(
        { xato: "Email/telefon va parolni kiriting." },
        { status: 400 }
      );
    }

    const natija = await oqituvchiKirish({ login, parol });
    if (!natija.ok) {
      return NextResponse.json(
        { xato: natija.xato },
        { status: natija.status }
      );
    }

    const response = NextResponse.json({
      oqituvchi: natija.sessiya.oqituvchi,
      manba: natija.sessiya.manba,
    });

    sessiyaCookieQoyish(response, {
      accessToken: natija.sessiya.accessToken,
      refreshToken: natija.sessiya.refreshToken,
      demoToken: natija.demoToken,
    });

    return response;
  } catch (err) {
    console.error("POST /api/auth/kirish xatosi:", err);
    return NextResponse.json(
      { xato: "Tizimga kirishda kutilmagan xato yuz berdi." },
      { status: 500 }
    );
  }
}
