import { NextResponse } from "next/server";
import { oqituvchiRoyxatdanOtish, sessiyaCookieQoyish } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      ism?: unknown;
      email?: unknown;
      parol?: unknown;
    };

    const ism = typeof body.ism === "string" ? body.ism : "";
    const email = typeof body.email === "string" ? body.email : "";
    const parol = typeof body.parol === "string" ? body.parol : "";

    const natija = await oqituvchiRoyxatdanOtish({ ism, email, parol });
    if (!natija.ok) {
      return NextResponse.json(
        { xato: natija.xato },
        { status: natija.status }
      );
    }

    const response = NextResponse.json(
      {
        oqituvchi: natija.sessiya.oqituvchi,
        manba: natija.sessiya.manba,
      },
      { status: 201 }
    );

    sessiyaCookieQoyish(response, {
      accessToken: natija.sessiya.accessToken,
      refreshToken: natija.sessiya.refreshToken,
      demoToken: natija.demoToken,
    });

    return response;
  } catch (err) {
    console.error("POST /api/auth/royxatdan-otish xatosi:", err);
    return NextResponse.json(
      { xato: "Ro'yxatdan o'tishda kutilmagan xato yuz berdi." },
      { status: 500 }
    );
  }
}
