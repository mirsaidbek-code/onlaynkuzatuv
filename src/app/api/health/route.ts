import { NextResponse } from "next/server";
import { isLiveKitConfigured } from "@/lib/livekit";
import { isR2Configured } from "@/lib/r2";
import {
  getSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const boshlanish = Date.now();
  const supabaseSozlangan = isSupabaseConfigured();
  const livekitSozlangan = isLiveKitConfigured();
  const r2Sozlangan = isR2Configured();
  const cronSecretSozlangan = Boolean(
    process.env.CRON_SECRET &&
      !process.env.CRON_SECRET.includes("your-cron-secret")
  );

  let supabaseHolat: "ulangan" | "sinov" | "xato" = supabaseSozlangan
    ? "ulangan"
    : "sinov";
  let supabaseMs: number | null = null;
  let supabaseXato: string | undefined;

  if (supabaseSozlangan) {
    const client = getSupabaseServerClient();
    if (client) {
      const pingStart = Date.now();
      const { error } = await client.from("xonalar").select("id").limit(1);
      supabaseMs = Date.now() - pingStart;
      if (error) {
        supabaseHolat = "xato";
        supabaseXato = error.message;
      }
    }
  }

  const soglom = supabaseHolat !== "xato";
  const javob = {
    holat: soglom ? "ok" : "xato",
    vaqt: new Date().toISOString(),
    javob_vaqti_ms: Date.now() - boshlanish,
    xizmatlar: {
      supabase: {
        sozlangan: supabaseSozlangan,
        holat: supabaseHolat,
        kechikish_ms: supabaseMs,
        ...(supabaseXato ? { xato: supabaseXato } : {}),
      },
      livekit: {
        sozlangan: livekitSozlangan,
      },
      r2: {
        sozlangan: r2Sozlangan,
      },
      cron: {
        sozlangan: cronSecretSozlangan,
      },
    },
  };

  return NextResponse.json(javob, { status: soglom ? 200 : 503 });
}
