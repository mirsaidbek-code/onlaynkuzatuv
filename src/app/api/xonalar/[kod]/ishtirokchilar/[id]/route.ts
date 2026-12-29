import { NextResponse } from "next/server";
import { getJoriySessiya, getSupabaseUserClient } from "@/lib/auth";
import { liveKitIshtirokchiniChiqar } from "@/lib/livekit";
import {
  hodisaQoshish,
  ishtirokchiHolatiniYangilash,
  ishtirokchiniIdBoyichaOlish,
  xonaHolatiniYangilash,
  xonaniKodBoyichaOlish,
} from "@/lib/supabase";
import type { IshtirokchiHolat } from "@/lib/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ kod: string; id: string }> }
) {
  try {
    const { kod, id } = await context.params;
    const xona = await xonaniKodBoyichaOlish(kod);
    if (!xona) {
      return NextResponse.json(
        { xato: "Xona topilmadi." },
        { status: 404 }
      );
    }

    const ishtirokchi = await ishtirokchiniIdBoyichaOlish(id);
    if (!ishtirokchi || ishtirokchi.xona_id !== xona.id) {
      return NextResponse.json(
        { xato: "Ishtirokchi topilmadi." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      holat: ishtirokchi.holat,
      xonaHolat: xona.holat,
      ishtirokchi,
    });
  } catch (err) {
    console.error("GET /api/xonalar/[kod]/ishtirokchilar/[id] xatosi:", err);
    return NextResponse.json(
      { xato: "Holatni tekshirib bo'lmadi." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ kod: string; id: string }> }
) {
  try {
    const { kod, id } = await context.params;
    const body = (await request.json()) as { holat?: unknown };
    const yangiHolat = typeof body.holat === "string" ? body.holat : "";

    // O'quvchi o'zi darsdan chiqqanda ("chiqdi") autentifikatsiyasiz ruxsat beriladi
    if (yangiHolat === "chiqdi") {
      const xona = await xonaniKodBoyichaOlish(kod);
      if (!xona) {
        return NextResponse.json({ xato: "Xona topilmadi." }, { status: 404 });
      }
      const mavjud = await ishtirokchiniIdBoyichaOlish(id);
      if (!mavjud || mavjud.xona_id !== xona.id) {
        return NextResponse.json(
          { xato: "Ishtirokchi topilmadi." },
          { status: 404 }
        );
      }
      const yangilangan = await ishtirokchiHolatiniYangilash(id, "chiqdi");
      return NextResponse.json({ ishtirokchi: yangilangan });
    }

    // Qabul qilish, rad etish va chiqarish — faqat xona egasi (o'qituvchi)
    const ruxsatHolatlar: readonly IshtirokchiHolat[] = [
      "qabul_qilindi",
      "rad_etildi",
      "chiqarildi",
    ];
    if (!ruxsatHolatlar.includes(yangiHolat as IshtirokchiHolat)) {
      return NextResponse.json(
        { xato: "Noto'g'ri ishtirokchi holati." },
        { status: 400 }
      );
    }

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

    const mavjud = await ishtirokchiniIdBoyichaOlish(id, kontekst);
    if (!mavjud || mavjud.xona_id !== xona.id) {
      return NextResponse.json(
        { xato: "Ishtirokchi bu xonada topilmadi." },
        { status: 404 }
      );
    }

    const yangilangan = await ishtirokchiHolatiniYangilash(
      id,
      yangiHolat as IshtirokchiHolat,
      kontekst
    );

    if (
      yangiHolat === "qabul_qilindi" &&
      (xona.holat === "yaratildi" || xona.holat === "kutilmoqda")
    ) {
      await xonaHolatiniYangilash(xona.id, "faol", kontekst);
    }

    if (yangiHolat === "chiqarildi") {
      if (mavjud.livekit_identity) {
        await liveKitIshtirokchiniChiqar(xona.kod, mavjud.livekit_identity);
      }
      await hodisaQoshish({
        xona_id: xona.id,
        ishtirokchi_id: mavjud.id,
        ishtirokchi_ismi: mavjud.ism,
        turi: "chiqarildi",
        tafsilot: "O'qituvchi tomonidan xonadan chiqarildi",
      });
    }

    return NextResponse.json({ ishtirokchi: yangilangan });
  } catch (err) {
    console.error("PATCH /api/xonalar/[kod]/ishtirokchilar/[id] xatosi:", err);
    return NextResponse.json(
      { xato: "Ishtirokchi holatini yangilab bo'lmadi." },
      { status: 500 }
    );
  }
}
