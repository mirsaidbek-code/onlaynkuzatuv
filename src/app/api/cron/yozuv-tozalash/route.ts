import { NextResponse, type NextRequest } from "next/server";
import { muddatiOtganYozuvlarniTozalash } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function cronRuxsatiniTekshir(request: NextRequest): {
  ruxsat: boolean;
  status?: number;
  xato?: string;
} {
  const secret = process.env.CRON_SECRET?.trim();
  const isProd = process.env.NODE_ENV === "production";

  if (!secret || secret.includes("your-cron-secret")) {
    if (isProd) {
      return {
        ruxsat: false,
        status: 500,
        xato: "CRON_SECRET muhit o'zgaruvchisi production'da sozlanmagan.",
      };
    }
    return { ruxsat: true };
  }

  const authHeader = request.headers.get("authorization") ?? "";
  if (authHeader !== `Bearer ${secret}`) {
    return {
      ruxsat: false,
      status: 401,
      xato: "Cron so'rovi tasdiqlanmadi.",
    };
  }

  return { ruxsat: true };
}

async function handleCron(request: NextRequest) {
  const tekshiruv = cronRuxsatiniTekshir(request);
  if (!tekshiruv.ruxsat) {
    return NextResponse.json(
      { xato: tekshiruv.xato },
      { status: tekshiruv.status ?? 401 }
    );
  }

  try {
    const natija = await muddatiOtganYozuvlarniTozalash();
    console.info(
      JSON.stringify({
        turi: "cron_yozuv_tozalash",
        daraja: natija.xatolar.length > 0 ? "warn" : "info",
        ...natija,
      })
    );
    return NextResponse.json(natija);
  } catch (err) {
    const xato =
      err instanceof Error ? err.message : "Yozuvlarni tozalashda noma'lum xato";
    console.error(
      JSON.stringify({
        turi: "cron_yozuv_tozalash_xato",
        daraja: "error",
        xato,
        vaqt: new Date().toISOString(),
      })
    );
    return NextResponse.json({ xato }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return handleCron(request);
}

export async function POST(request: NextRequest) {
  return handleCron(request);
}
