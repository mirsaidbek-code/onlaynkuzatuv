"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AudioTrack,
  isTrackReference,
  LiveKitRoom,
  useLocalParticipant,
  useRemoteParticipants,
  useTracks,
  VideoTrack,
} from "@livekit/components-react";
import {
  RemoteTrackPublication,
  Track,
  VideoPresets,
  type Participant,
} from "livekit-client";
import {
  Camera,
  CameraOff,
  CheckCircle2,
  Loader2,
  LogOut,
  Mic,
  MicOff,
  Monitor,
  MonitorOff,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { LiveKitMetadata, Xona } from "@/lib/types";

interface OquvchiXonaProps {
  xona: Xona;
}

function isOqituvchi(participant: Participant): boolean {
  if (participant.identity.startsWith("oqituvchi-")) return true;
  if (participant.metadata) {
    try {
      const meta = JSON.parse(participant.metadata) as Partial<LiveKitMetadata>;
      return meta.rol === "oqituvchi";
    } catch {
      return false;
    }
  }
  return false;
}

function OquvchiDarsIchki({
  xona,
  ism,
  ekranQollabQuvvatlanadi,
  onChiqish,
}: {
  xona: Xona;
  ism: string;
  ekranQollabQuvvatlanadi: boolean;
  onChiqish: () => void;
}) {
  const {
    localParticipant,
    isCameraEnabled,
    isMicrophoneEnabled,
    isScreenShareEnabled,
  } = useLocalParticipant();
  const remoteParticipants = useRemoteParticipants();

  const [ekranXato, setEkranXato] = useState<string | null>(null);
  const [kameraYuklanmoqda, setKameraYuklanmoqda] = useState(false);

  // SFU darajasida izolyatsiya:
  // 1) O'quvchi faqat o'qituvchining oqimlariga obuna bo'ladi (boshqa o'quvchilarnikiga emas)
  // 2) O'quvchining o'z kamera/ekran/mikrofon oqimlari faqat o'qituvchiga ochiq bo'ladi
  useEffect(() => {
    const oqituvchilar = remoteParticipants.filter((p) => isOqituvchi(p));

    localParticipant.setTrackSubscriptionPermissions(
      false,
      oqituvchilar.map((o) => ({
        participantIdentity: o.identity,
        allowAll: true,
      }))
    );

    for (const participant of remoteParticipants) {
      const ruxsat = isOqituvchi(participant);
      for (const pub of participant.trackPublications.values()) {
        if (pub instanceof RemoteTrackPublication) {
          if (ruxsat && !pub.isSubscribed) {
            pub.setSubscribed(true);
          } else if (!ruxsat && pub.isSubscribed) {
            pub.setSubscribed(false);
          }
        }
      }
    }
  }, [localParticipant, remoteParticipants]);

  const barchaVideo = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: false },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: true }
  );

  const barchaAudio = useTracks(
    [{ source: Track.Source.Microphone, withPlaceholder: false }],
    { onlySubscribed: true }
  );

  // PRD qoidasi: o'quvchi FAQAT o'qituvchini va uning ekranini ko'radi
  const oqituvchiVideo = barchaVideo
    .filter(isTrackReference)
    .filter((t) => !t.participant.isLocal && isOqituvchi(t.participant));
  const oqituvchiEkrani = oqituvchiVideo.find(
    (t) => t.source === Track.Source.ScreenShare
  );
  const oqituvchiKamerasi = oqituvchiVideo.find(
    (t) => t.source === Track.Source.Camera
  );
  const oqituvchiAudiosi = barchaAudio
    .filter(isTrackReference)
    .filter((t) => !t.participant.isLocal && isOqituvchi(t.participant));

  async function kameraAlmashtir() {
    setKameraYuklanmoqda(true);
    try {
      await localParticipant.setCameraEnabled(!isCameraEnabled, {
        resolution: VideoPresets.h360.resolution,
      });
    } catch {
      setEkranXato("Kameraga ruxsat berilmadi. Brauzer sozlamalarini tekshiring.");
    } finally {
      setKameraYuklanmoqda(false);
    }
  }

  async function mikrofonAlmashtir() {
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    } catch {
      setEkranXato("Mikrofonga ruxsat berilmadi.");
    }
  }

  async function ekranUlashAlmashtir() {
    setEkranXato(null);
    if (!ekranQollabQuvvatlanadi) {
      setEkranXato("Bu qurilmada ekran ulashish qo'llab-quvvatlanmaydi.");
      return;
    }
    try {
      await localParticipant.setScreenShareEnabled(!isScreenShareEnabled, {
        audio: false,
        resolution: { width: 854, height: 480, frameRate: 10 },
      });
    } catch {
      setEkranXato(
        "Ekran ulashish bekor qilindi yoki ruxsat berilmadi. Qayta urinib ko'ring."
      );
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA]">
      {/* O'qituvchi audiosi (faqat o'qituvchiniki) */}
      {oqituvchiAudiosi.map((audioTrack) => (
        <AudioTrack key={audioTrack.publication.trackSid} trackRef={audioTrack} />
      ))}

      {/* Yuqori holat satri */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#E5E7EB] bg-white px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#1E3A5F] text-white">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="truncate font-heading text-[15px] font-semibold text-[#111827]">
              {xona.nomi}
            </div>
            <div className="text-[12px] text-[#4B5563]">O&apos;quvchi: {ism}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="muvaffaqiyat" className="hidden sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-[#15803D]" />
            Kuzatuv faol
          </Badge>
          <Button variant="destructive" size="sm" onClick={onChiqish}>
            <LogOut className="h-4 w-4" />
            Darsdan chiqish
          </Button>
        </div>
      </header>

      {/* Asosiy dars oynasi — faqat o'qituvchi */}
      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-4 p-4 sm:p-6">
        {ekranQollabQuvvatlanadi && !isScreenShareEnabled && (
          <div className="flex flex-col items-start justify-between gap-3 rounded-[8px] border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 sm:flex-row sm:items-center">
            <div className="text-[13px] text-[#B45309]">
              Dars va imtihon qoidasiga ko&apos;ra noutbuk ekraningizni ulashing.
            </div>
            <Button size="sm" onClick={ekranUlashAlmashtir}>
              <Monitor className="h-4 w-4" />
              Ekranni ulashish
            </Button>
          </div>
        )}

        {!ekranQollabQuvvatlanadi && (
          <div className="flex items-center gap-2 rounded-[8px] border border-[#E5E7EB] bg-white px-4 py-2.5 text-[13px] text-[#4B5563]">
            <Smartphone className="h-4 w-4 shrink-0 text-[#1E3A5F]" />
            Mobil rejim: frontal kamera va oyna nazorati faol.
          </div>
        )}

        {ekranXato && (
          <div className="rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-[13px] text-[#B91C1C]">
            {ekranXato}
          </div>
        )}

        <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-4">
          {/* O'qituvchining asosiy tasviri (ekran yoki kamera) */}
          <Card className="flex min-h-[360px] flex-col overflow-hidden lg:col-span-3">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-2.5">
              <span className="font-heading text-[14px] font-medium text-[#111827]">
                {oqituvchiEkrani
                  ? "O'qituvchi ekrani"
                  : "O'qituvchi dars oynasi"}
              </span>
              <Badge variant={oqituvchiVideo.length > 0 ? "muvaffaqiyat" : "neytral"}>
                {oqituvchiVideo.length > 0 ? "Jonli" : "Kutilmoqda"}
              </Badge>
            </div>
            <div className="relative flex flex-1 items-center justify-center bg-[#111827]">
              {oqituvchiEkrani ? (
                <VideoTrack
                  trackRef={oqituvchiEkrani}
                  className="h-full max-h-[600px] w-full object-contain"
                />
              ) : oqituvchiKamerasi ? (
                <VideoTrack
                  trackRef={oqituvchiKamerasi}
                  className="h-full max-h-[600px] w-full object-contain"
                />
              ) : (
                <div className="px-6 text-center text-white/80">
                  <p className="font-heading text-[16px] font-medium">
                    O&apos;qituvchi ulanishi kutilmoqda...
                  </p>
                  <p className="mt-1 text-[13px] text-white/60">
                    O&apos;qituvchi kamera yoki ekranini yoqqach shu yerda
                    ko&apos;rinadi. Boshqa o&apos;quvchilar maxfiylik sababli
                    ko&apos;rsatilmaydi.
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Yon holat kartasi (o'qituvchi kichik kamerasi + o'quvchi boshqaruvi) */}
          <div className="flex flex-col gap-4">
            {oqituvchiEkrani && oqituvchiKamerasi && (
              <Card className="overflow-hidden">
                <div className="border-b border-[#E5E7EB] px-3 py-2 text-[12px] font-medium text-[#4B5563]">
                  O&apos;qituvchi kamerasi
                </div>
                <div className="aspect-video bg-[#111827]">
                  <VideoTrack
                    trackRef={oqituvchiKamerasi}
                    className="h-full w-full object-cover"
                  />
                </div>
              </Card>
            )}

            <Card>
              <CardHeader className="pb-3">
                <CardTitle>Sizning holatingiz</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-[#4B5563]">Kamera</span>
                  <Badge variant={isCameraEnabled ? "muvaffaqiyat" : "xato"}>
                    {isCameraEnabled ? "Yoqilgan" : "O'chirilgan"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-[#4B5563]">Ekran ulashish</span>
                  <Badge
                    variant={
                      isScreenShareEnabled
                        ? "muvaffaqiyat"
                        : ekranQollabQuvvatlanadi
                          ? "ogohlantirish"
                          : "neytral"
                    }
                  >
                    {isScreenShareEnabled
                      ? "Ulashilgan"
                      : ekranQollabQuvvatlanadi
                        ? "Ulashilmagan"
                        : "Mobil rejim"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-[#4B5563]">Mikrofon</span>
                  <Badge variant={isMicrophoneEnabled ? "muvaffaqiyat" : "neytral"}>
                    {isMicrophoneEnabled ? "Yoqilgan" : "O'chirilgan"}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 gap-2 border-t border-[#E5E7EB] pt-3">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={kameraYuklanmoqda}
                    onClick={kameraAlmashtir}
                  >
                    {isCameraEnabled ? (
                      <>
                        <Camera className="h-4 w-4 text-[#15803D]" />
                        Kamerani o&apos;chirish
                      </>
                    ) : (
                      <>
                        <CameraOff className="h-4 w-4 text-[#B91C1C]" />
                        Kamerani yoqish
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={mikrofonAlmashtir}
                  >
                    {isMicrophoneEnabled ? (
                      <>
                        <Mic className="h-4 w-4 text-[#15803D]" />
                        Mikrofonni o&apos;chirish
                      </>
                    ) : (
                      <>
                        <MicOff className="h-4 w-4 text-[#4B5563]" />
                        Mikrofonni yoqish
                      </>
                    )}
                  </Button>

                  {ekranQollabQuvvatlanadi && (
                    <Button
                      type="button"
                      variant={isScreenShareEnabled ? "secondary" : "default"}
                      size="sm"
                      onClick={ekranUlashAlmashtir}
                    >
                      {isScreenShareEnabled ? (
                        <>
                          <MonitorOff className="h-4 w-4" />
                          Ekranni to&apos;xtatish
                        </>
                      ) : (
                        <>
                          <Monitor className="h-4 w-4" />
                          Ekranni ulashish
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

export function OquvchiXona({ xona }: OquvchiXonaProps) {
  const [ism, setIsm] = useState("");
  const [rozilik, setRozilik] = useState(false);
  const [yuklanmoqda, setYuklanmoqda] = useState(false);
  const [xato, setXato] = useState<string | null>(null);
  const [ekranQollabQuvvatlanadi, setEkranQollabQuvvatlanadi] = useState(true);
  const [ulanish, setUlanish] = useState<{
    token: string;
    url: string;
  } | null>(null);

  useEffect(() => {
    const bor =
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getDisplayMedia);
    setEkranQollabQuvvatlanadi(bor);
  }, []);

  async function xonagaKirish(e: FormEvent) {
    e.preventDefault();
    setXato(null);

    if (ism.trim().length < 2) {
      setXato("Iltimos, ism-familiyangizni kiriting.");
      return;
    }

    if (!rozilik) {
      setXato(
        "Davom etish uchun \"Kamera, ekran kuzatiladi va video yoziladi\" rozilik katakchasini belgilang."
      );
      return;
    }

    setYuklanmoqda(true);
    try {
      const javob = await fetch("/api/livekit/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kod: xona.kod,
          ism: ism.trim(),
          rol: "oquvchi",
          rozilik: true,
          qurilmaTuri: ekranQollabQuvvatlanadi ? "noutbuk" : "telefon",
        }),
      });

      const data = (await javob.json()) as {
        token?: string;
        url?: string;
        xato?: string;
      };

      if (!javob.ok || !data.token || !data.url) {
        setXato(data.xato ?? "Xonaga ulanib bo'lmadi. Qayta urinib ko'ring.");
        return;
      }

      setUlanish({ token: data.token, url: data.url });
    } catch {
      setXato("Tarmoq xatosi. Internet aloqasini tekshirib, qayta urinib ko'ring.");
    } finally {
      setYuklanmoqda(false);
    }
  }

  if (ulanish) {
    return (
      <LiveKitRoom
        token={ulanish.token}
        serverUrl={ulanish.url}
        connect={true}
        connectOptions={{ autoSubscribe: false }}
        video={true}
        audio={true}
        options={{
          videoCaptureDefaults: {
            resolution: VideoPresets.h360.resolution,
          },
          publishDefaults: {
            videoEncoding: {
              maxBitrate: 450_000,
              maxFramerate: 15,
            },
            screenShareEncoding: {
              maxBitrate: 600_000,
              maxFramerate: 10,
            },
          },
        }}
        onDisconnected={() => setUlanish(null)}
        onError={(err) => {
          setXato(`Aloqa xatosi: ${err.message}`);
          setUlanish(null);
        }}
      >
        <OquvchiDarsIchki
          xona={xona}
          ism={ism.trim()}
          ekranQollabQuvvatlanadi={ekranQollabQuvvatlanadi}
          onChiqish={() => setUlanish(null)}
        />
      </LiveKitRoom>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F9FA] px-4 py-8">
      <Card className="w-full max-w-[460px]">
        <CardHeader className="border-b border-[#E5E7EB]">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[13px] font-medium text-[#1E3A5F]">
              <ShieldCheck className="h-4 w-4" />
              Onlayn Kuzatuv
            </span>
            <Badge variant="asosiy">
              {xona.turi === "imtihon" ? "Imtihon" : "Dars"}
            </Badge>
          </div>
          <CardTitle className="pt-2 text-[20px] font-semibold">
            {xona.nomi}
          </CardTitle>
          <p className="text-[13px] text-[#4B5563]">
            Ro&apos;yxatdan o&apos;tish shart emas — ismingizni yozib xonaga
            kiring.
          </p>
        </CardHeader>

        <CardContent className="p-6">
          <form onSubmit={xonagaKirish} className="space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="oquvchi-ismi"
                className="block text-[14px] font-medium text-[#111827]"
              >
                Ism-familiyangiz
              </label>
              <Input
                id="oquvchi-ismi"
                placeholder="Masalan: Azizbek Karimov"
                value={ism}
                onChange={(e) => setIsm(e.target.value)}
                hasError={Boolean(xato && ism.trim().length < 2)}
                disabled={yuklanmoqda}
                autoFocus
              />
            </div>

            <div className="rounded-[8px] border border-[#E5E7EB] bg-[#F8F9FA] p-3.5 text-[13px] text-[#4B5563]">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A5F]" />
                <div>
                  {ekranQollabQuvvatlanadi ? (
                    <span>
                      Kirishda brauzer <strong>kamera</strong> va{" "}
                      <strong>mikrofon</strong> ruxsatini so&apos;raydi.
                      Xonaga kirgach noutbuk ekraningizni ham ulashing.
                    </span>
                  ) : (
                    <span>
                      Mobil qurilmada <strong>frontal kamera</strong> va oyna
                      nazorati ishlaydi.
                    </span>
                  )}
                </div>
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-[8px] border border-[#E5E7EB] bg-white p-3 text-[13px] text-[#111827]">
              <input
                type="checkbox"
                checked={rozilik}
                onChange={(e) => setRozilik(e.target.checked)}
                required
                className="mt-0.5 h-4 w-4 rounded border-[#E5E7EB] accent-[#1E3A5F]"
              />
              <span>
                <strong>Kamera, ekran kuzatiladi va video yoziladi</strong> —
                rozilik beraman. Tasvirlar faqat o&apos;qituvchiga
                ko&apos;rinadi.
              </span>
            </label>

            {xato && (
              <div className="rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#B91C1C]">
                {xato}
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={yuklanmoqda || !rozilik}
            >
              {yuklanmoqda && <Loader2 className="h-4 w-4 animate-spin" />}
              Xonaga kirish
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
