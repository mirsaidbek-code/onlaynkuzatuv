import { NextResponse } from "next/server";
import { getJoriySessiya } from "@/lib/auth";

export async function GET() {
  const sessiya = await getJoriySessiya();
  if (!sessiya) {
    return NextResponse.json(
      { xato: "Tizimga kirish talab qilinadi." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    oqituvchi: sessiya.oqituvchi,
    manba: sessiya.manba,
  });
}
