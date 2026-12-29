export type DiagnostikaManba =
  | "livekit_ulanish"
  | "video_yuklash"
  | "video_yozuv"
  | "brauzer_xato"
  | "boshqa";

export interface XatoHisobot {
  manba: DiagnostikaManba;
  xabar: string;
  xonaKod?: string;
  tafsilot?: Record<string, string | number | boolean | null | undefined>;
}

/**
 * Klientdagi muhim xatolarni (LiveKit ulanish, video yuklash, kutilmagan xatolar)
 * server diagnostika endpointiga yuboradi — Vercel Logs orqali kuzatish uchun.
 */
export function xatoniQaydEt(hisobot: XatoHisobot): void {
  if (typeof window === "undefined") return;

  try {
    const payload = JSON.stringify({
      manba: hisobot.manba,
      xabar: hisobot.xabar.slice(0, 500),
      xonaKod: hisobot.xonaKod?.slice(0, 64),
      sahifa: window.location.pathname.slice(0, 120),
      tafsilot: hisobot.tafsilot,
    });

    void fetch("/api/diagnostika/xato", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Monitoring xatosi asosiy oqimni buzmasligi kerak
    });
  } catch {
    // E'tiborsiz qoldiramiz
  }
}
