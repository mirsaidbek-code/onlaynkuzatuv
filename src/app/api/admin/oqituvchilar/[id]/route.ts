import { NextResponse, type NextRequest } from "next/server";
import {
  getAdminSessiya,
  getSinovOqituvchilar,
  isSupabaseServiceRoleConfigured,
} from "@/lib/auth";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase";
import type { Oqituvchi } from "@/lib/types";

export const dynamic = "force-dynamic";

function parolsiz(oqituvchi: Oqituvchi & { parol?: string }): Oqituvchi {
  const { parol: _parol, ...toza } = oqituvchi;
  void _parol;
  return toza;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const sessiya = await getAdminSessiya();
  if (!sessiya) {
    return NextResponse.json(
      { xato: "Faqat texnik admin o'qituvchilarni boshqara oladi." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json(
      { xato: "O'qituvchi identifikatori ko'rsatilmagan." },
      { status: 400 }
    );
  }

  let body: {
    faol?: boolean;
    yangiParol?: string;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { xato: "So'rov ma'lumoti noto'g'ri formatda." },
      { status: 400 }
    );
  }

  const faolBormi = typeof body.faol === "boolean";
  const parolBormi = typeof body.yangiParol === "string";

  if (!faolBormi && !parolBormi) {
    return NextResponse.json(
      { xato: "Yangilash uchun holat yoki yangi parol kiritilishi kerak." },
      { status: 400 }
    );
  }

  if (faolBormi && body.faol === false && id === sessiya.oqituvchi.id) {
    return NextResponse.json(
      { xato: "O'z admin akkauntingizni bloklay olmaysiz." },
      { status: 400 }
    );
  }

  if (parolBormi && (body.yangiParol?.length ?? 0) < 6) {
    return NextResponse.json(
      { xato: "Yangi parol kamida 6 ta belgidan iborat bo'lishi kerak." },
      { status: 400 }
    );
  }

  if (isSupabaseConfigured()) {
    const adminClient = getSupabaseServerClient();
    if (!adminClient) {
      return NextResponse.json(
        { xato: "Supabase ulanishi topilmadi." },
        { status: 503 }
      );
    }

    const { data: mavjud, error: topishXato } = await adminClient
      .from("oqituvchilar")
      .select(
        "id, auth_user_id, ism, email, telefon, rol, faol, yaratilgan_vaqt"
      )
      .eq("id", id)
      .maybeSingle();

    if (topishXato || !mavjud) {
      return NextResponse.json(
        { xato: "O'qituvchi topilmadi." },
        { status: 404 }
      );
    }

    const oqituvchi = mavjud as Oqituvchi;

    if (parolBormi) {
      if (!isSupabaseServiceRoleConfigured()) {
        return NextResponse.json(
          {
            xato: "Parolni tiklash uchun SUPABASE_SERVICE_ROLE_KEY sozlanishi kerak.",
          },
          { status: 503 }
        );
      }

      if (!oqituvchi.auth_user_id) {
        return NextResponse.json(
          {
            xato: "Ushbu o'qituvchi Supabase Auth akkauntiga bog'lanmagan.",
          },
          { status: 400 }
        );
      }

      const { error: parolXato } =
        await adminClient.auth.admin.updateUserById(oqituvchi.auth_user_id, {
          password: body.yangiParol,
        });

      if (parolXato) {
        return NextResponse.json(
          { xato: "Parolni yangilab bo'lmadi: " + parolXato.message },
          { status: 500 }
        );
      }
    }

    let yangilangan = oqituvchi;

    if (faolBormi) {
      const { data: updated, error: updateError } = await adminClient
        .from("oqituvchilar")
        .update({ faol: body.faol })
        .eq("id", id)
        .select(
          "id, auth_user_id, ism, email, telefon, rol, faol, yaratilgan_vaqt"
        )
        .single();

      if (updateError || !updated) {
        return NextResponse.json(
          { xato: "O'qituvchi holatini yangilab bo'lmadi." },
          { status: 500 }
        );
      }

      yangilangan = updated as Oqituvchi;

      if (isSupabaseServiceRoleConfigured() && oqituvchi.auth_user_id) {
        await adminClient.auth.admin.updateUserById(oqituvchi.auth_user_id, {
          ban_duration: body.faol ? "none" : "876000h",
        });
      }
    }

    return NextResponse.json({
      oqituvchi: yangilangan,
      parolYangilandi: parolBormi,
      manba: "supabase",
    });
  }

  // Lokal sinov rejimi
  const royxat = getSinovOqituvchilar();
  const topildi = royxat.find((o) => o.id === id);
  if (!topildi) {
    return NextResponse.json(
      { xato: "O'qituvchi topilmadi." },
      { status: 404 }
    );
  }

  if (faolBormi && typeof body.faol === "boolean") {
    topildi.faol = body.faol;
  }
  if (parolBormi && body.yangiParol) {
    topildi.parol = body.yangiParol;
  }

  return NextResponse.json({
    oqituvchi: parolsiz(topildi),
    parolYangilandi: parolBormi,
    manba: "sinov",
  });
}
