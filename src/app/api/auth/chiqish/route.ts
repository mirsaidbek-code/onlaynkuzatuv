import { NextResponse } from "next/server";
import { sessiyaCookieTozalash } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  sessiyaCookieTozalash(response);
  return response;
}
