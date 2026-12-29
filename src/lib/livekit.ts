import { AccessToken, RoomServiceClient } from "livekit-server-sdk";
import type { FoydalanuvchiRoli, LiveKitMetadata } from "./types";

export function isLiveKitConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_LIVEKIT_URL ?? "";
  const apiKey = process.env.LIVEKIT_API_KEY ?? "";
  const apiSecret = process.env.LIVEKIT_API_SECRET ?? "";
  return Boolean(
    url &&
      apiKey &&
      apiSecret &&
      !url.includes("your-project") &&
      !apiKey.includes("your-livekit") &&
      !apiSecret.includes("your-livekit")
  );
}

export function getLiveKitUrl(): string {
  return process.env.NEXT_PUBLIC_LIVEKIT_URL ?? "";
}

export async function liveKitTokenYarat({
  xonaKodi,
  ism,
  rol,
  identity: berilganIdentity,
}: {
  xonaKodi: string;
  ism: string;
  rol: FoydalanuvchiRoli;
  identity?: string;
}): Promise<{ token: string; identity: string; url: string }> {
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const url = getLiveKitUrl();

  if (!apiKey || !apiSecret || !url || !isLiveKitConfigured()) {
    throw new Error(
      "LiveKit Cloud muhit o'zgaruvchilari sozlanmagan (.env.local faylini tekshiring)."
    );
  }

  const suffix = Math.random().toString(36).slice(2, 7);
  const identity = berilganIdentity?.trim() || `${rol}-${suffix}`;
  const metadata: LiveKitMetadata = { rol, ism };

  const at = new AccessToken(apiKey, apiSecret, {
    identity,
    name: ism,
    metadata: JSON.stringify(metadata),
    ttl: "4h",
  });

  if (rol === "oqituvchi") {
    at.addGrant({
      roomJoin: true,
      room: xonaKodi,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
      canUpdateOwnMetadata: true,
      roomAdmin: true,
    });
  } else {
    // O'quvchi admin emas, o'z metadata/rolini o'zgartira olmaydi;
    // SFU darajasida faqat o'qituvchi oqimiga obuna bo'lish cheklovi bilan ishlaydi.
    at.addGrant({
      roomJoin: true,
      room: xonaKodi,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
      canUpdateOwnMetadata: false,
      roomAdmin: false,
      hidden: false,
    });
  }

  const token = await at.toJwt();
  return { token, identity, url };
}

export async function liveKitIshtirokchiniChiqar(
  xonaKodi: string,
  identity: string
): Promise<void> {
  if (!isLiveKitConfigured() || !identity) return;
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const wsUrl = getLiveKitUrl();
  if (!apiKey || !apiSecret || !wsUrl) return;

  try {
    const httpUrl = wsUrl
      .replace(/^wss:\/\//i, "https://")
      .replace(/^ws:\/\//i, "http://");
    const roomService = new RoomServiceClient(httpUrl, apiKey, apiSecret);
    await roomService.removeParticipant(xonaKodi, identity);
  } catch (err) {
    console.warn("LiveKit ishtirokchini chiqarishda ogohlantirish:", err);
  }
}
