import { AccessToken } from "livekit-server-sdk";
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
}: {
  xonaKodi: string;
  ism: string;
  rol: FoydalanuvchiRoli;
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
  const identity = `${rol}-${suffix}`;
  const metadata: LiveKitMetadata = { rol, ism };

  const at = new AccessToken(apiKey, apiSecret, {
    identity,
    name: ism,
    metadata: JSON.stringify(metadata),
    ttl: "4h",
  });

  at.addGrant({
    roomJoin: true,
    room: xonaKodi,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
    roomAdmin: rol === "oqituvchi",
  });

  const token = await at.toJwt();
  return { token, identity, url };
}
