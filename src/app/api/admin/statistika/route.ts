import { NextResponse } from "next/server";
import { getAdminSessiya, getSinovOqituvchilar } from "@/lib/auth";
import { adminStatistikaOlish } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const sessiya = await getAdminSessiya();
  if (!sessiya) {
    return NextResponse.json(
      { xato: "Faqat texnik admin statistikani ko'ra oladi." },
      { status: 403 }
    );
  }

  const statistika = await adminStatistikaOlish(getSinovOqituvchilar());
  return NextResponse.json({ statistika });
}
