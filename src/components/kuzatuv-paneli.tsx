"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AudioTrack,
  isTrackReference,
  LiveKitRoom,
  useLocalParticipant,
  useParticipants,
  useTracks,
  VideoTrack,
  type TrackReference,
} from "@livekit/components-react";
import { Track, VideoPresets, type Participant } from "livekit-client";
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  CameraOff,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  Loader2,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Monitor,
  MonitorOff,
  RefreshCw,
  Square,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useDarsYozuv } from "@/hooks/use-dars-yozuv";
import type { LiveKitMetadata, Xona } from "@/lib/types";

interface KuzatuvPaneliProps {
  xona: Xona;
}

function isOquvchi(participant: Participant): boolean {
  if (participant.isLocal) return false;
  if (participant.identity.startsWith("oquvchi-")) return true;
  if (participant.metadata) {
    try {
      const meta = JSON.parse(participant.metadata) as Partial<LiveKitMetadata>;
      return meta.rol === "oquvchi";
    } catch {
      return false;
    }
  }
  return false;
}

function taymerFormatla(soniya: number): string {
  const soat = Math.floor(soniya / 3600);
  const daqiqa = Math.floor((soniya % 3600) / 60);
  const qoldiq = soniya % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return soat > 0
    ? `${pad(soat)}:${pad(daqiqa)}:${pad(qoldiq)}`
    : `${pad(daqiqa)}:${pad(qoldiq)}`;
}

function OquvchiKartochka({
  participant,
  kamera,
  ekran,
  kattalashtirilgan,
  onKattalashtir,
}: {
  participant: Participant;
  kamera?: TrackReference;
  ekran?: TrackReference;
  kattalashtirilgan: boolean;
  onKattalashtir: () => void;
}) {
  const kameraBor = Boolean(kamera);
  const ekranBor = Boolean(ekran);

  // DESIGN.md: miltillashsiz yumshoq ramka (kamera o'chiq -> xato, ekran yo'q -> urg'u)
  const ramkaSinfi = !kameraBor
    ? "border-2 border-[#B91C1C]"
    : !ekranBor
      ? "border-2 border-[#B45309]"
      : "border border-[#E5E7EB]";

  const holatBadge = !kameraBor
    ? { matn: "Kamera o'chiq", variant: "xato" as const }
    : !ekranBor
      ? { matn: "Ekran ulashilmagan", variant: "ogohlantirish" as const }
      : { matn: "Faol", variant: "muvaffaqiyat" as const };

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-[8px] bg-white ${ramkaSinfi} ${
        kattalashtirilgan ? "col-span-full" : ""
      }`}
    >
      {/* Kamera va ekran tasvirlari yonma-yon */}
      <div
        className={`grid gap-1 bg-[#111827] p-1 ${
          kattalashtirilgan
            ? "grid-cols-1 md:grid-cols-2"
            : "grid-cols-2"
        }`}
      >
        {/* Kamera oynasi */}
        <div className="relative aspect-video overflow-hidden rounded-[4px] bg-[#1F2937]">
          {kamera ? (
            <VideoTrack
              trackRef={kamera}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[#9CA3AF]">
              <CameraOff className="h-5 w-5" />
              <span className="text-[11px]">Kamera yo&apos;q</span>
            </div>
          )}
          <span className="absolute top-1.5 left-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
            Kamera
          </span>
        </div>

        {/* Ekran oynasi */}
        <div className="relative aspect-video overflow-hidden rounded-[4px] bg-[#1F2937]">
          {ekran ? (
            <VideoTrack
              trackRef={ekran}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[#9CA3AF]">
              <MonitorOff className="h-5 w-5" />
              <span className="text-[11px]">Ekran yo&apos;q</span>
            </div>
          )}
          <span className="absolute top-1.5 left-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
            Ekran
          </span>
        </div>
      </div>

      {/* Pastki satr: ism, holat nishoni va kattalashtirish */}
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <div className="min-w-0">
          <div className="truncate font-heading text-[14px] font-medium text-[#111827]">
            {participant.name || participant.identity}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Badge variant={holatBadge.variant}>{holatBadge.matn}</Badge>
          <button
            type="button"
            onClick={onKattalashtir}
            title={kattalashtirilgan ? "Kichraytirish" : "Kattalashtirish"}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]"
          >
            {kattalashtirilgan ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function PanelIchki({ xona }: { xona: Xona }) {
  const router = useRouter();
  const {
    localParticipant,
    isCameraEnabled,
    isMicrophoneEnabled,
    isScreenShareEnabled,
  } = useLocalParticipant();
  const participants = useParticipants();
  const yozuv = useDarsYozuv(xona.kod);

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

  const [soniya, setSoniya] = useState(0);
  const [nusxalandi, setNusxalandi] = useState(false);
  const [ovozYoqiq, setOvozYoqiq] = useState(true);
  const [kattalashtirilganId, setKattalashtirilganId] = useState<string | null>(
    null
  );

  useEffect(() => {
    const timer = setInterval(() => setSoniya((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const oquvchilar = useMemo(
    () => participants.filter(isOquvchi),
    [participants]
  );

  const oquvchiAudiosi = useMemo(
    () =>
      barchaAudio
        .filter(isTrackReference)
        .filter((t) => isOquvchi(t.participant)),
    [barchaAudio]
  );

  const videoTracklar = useMemo(
    () => barchaVideo.filter(isTrackReference),
    [barchaVideo]
  );

  async function havolaniNusxala() {
    const manzil = `${window.location.origin}/xona/${xona.kod}`;
    try {
      await navigator.clipboard.writeText(manzil);
      setNusxalandi(true);
      setTimeout(() => setNusxalandi(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA]">
      {ovozYoqiq &&
        oquvchiAudiosi.map((audioTrack) => (
          <AudioTrack
            key={audioTrack.publication.trackSid}
            trackRef={audioTrack}
          />
        ))}

      {/* 56px Top Bar (DESIGN.md) */}
      <header className="sticky top-0 z-30 flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-white px-4 py-2 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button asChild variant="ghost" size="icon" title="Xonalar ro'yxati">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate font-heading text-[16px] font-semibold text-[#111827]">
                {xona.nomi}
              </h1>
              <Badge variant="asosiy">
                {xona.turi === "imtihon" ? "Imtihon" : "Dars"}
              </Badge>
            </div>
          </div>
          <div className="hidden items-center gap-3 border-l border-[#E5E7EB] pl-3 text-[13px] text-[#4B5563] md:flex">
            <span className="tabular-nums font-medium text-[#111827]">
              {taymerFormatla(soniya)}
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Users className="h-3.5 w-3.5" />
              {oquvchilar.length} faol
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={havolaniNusxala}>
            {nusxalandi ? (
              <>
                <Check className="h-4 w-4 text-[#15803D]" />
                Nusxalandi
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Havolani nusxalash
              </>
            )}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              localParticipant.setCameraEnabled(!isCameraEnabled, {
                resolution: VideoPresets.h540.resolution,
              })
            }
          >
            {isCameraEnabled ? (
              <Camera className="h-4 w-4 text-[#15803D]" />
            ) : (
              <CameraOff className="h-4 w-4 text-[#4B5563]" />
            )}
            <span className="hidden sm:inline">Kamera</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)
            }
          >
            {isMicrophoneEnabled ? (
              <Mic className="h-4 w-4 text-[#15803D]" />
            ) : (
              <MicOff className="h-4 w-4 text-[#4B5563]" />
            )}
            <span className="hidden sm:inline">Mikrofon</span>
          </Button>

          <Button
            variant={isScreenShareEnabled ? "default" : "secondary"}
            size="sm"
            onClick={() =>
              localParticipant.setScreenShareEnabled(!isScreenShareEnabled)
            }
          >
            {isScreenShareEnabled ? (
              <MonitorOff className="h-4 w-4" />
            ) : (
              <Monitor className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {isScreenShareEnabled ? "Ekranni to'xtatish" : "Ekran ulashish"}
            </span>
          </Button>

          <Button
            variant="secondary"
            size="icon"
            title={ovozYoqiq ? "O'quvchilar ovozini o'chirish" : "Ovozni yoqish"}
            onClick={() => setOvozYoqiq((v) => !v)}
          >
            {ovozYoqiq ? (
              <Volume2 className="h-4 w-4 text-[#111827]" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#9CA3AF]" />
            )}
          </Button>

          {/* Video yozuv tugmasi (MediaRecorder -> Cloudflare R2) */}
          {yozuv.holat === "yozmoqda" ? (
            <Button
              variant="destructive"
              size="sm"
              onClick={yozuv.yozuvniToxtatish}
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span className="tabular-nums">
                To&apos;xtatish · {taymerFormatla(yozuv.yozuvSoniya)}
              </span>
            </Button>
          ) : yozuv.holat === "yuklanmoqda" ? (
            <Button variant="secondary" size="sm" disabled>
              <Loader2 className="h-4 w-4 animate-spin text-[#1E3A5F]" />
              Yuklanmoqda...
            </Button>
          ) : (
            <Button
              variant="default"
              size="sm"
              onClick={() => void yozuv.yozuvniBoshlash()}
            >
              <Circle className="h-3.5 w-3.5 fill-[#EF4444] text-[#EF4444]" />
              Yozuvni boshlash
            </Button>
          )}

          <Button
            variant="destructive"
            size="sm"
            disabled={yozuv.holat === "yuklanmoqda"}
            onClick={() => {
              if (yozuv.holat === "yozmoqda") {
                yozuv.yozuvniToxtatish();
                return;
              }
              const query = yozuv.saqlanganYozuv
                ? `?saqlandi=1&xona=${encodeURIComponent(xona.kod)}`
                : "";
              router.push(`/arxiv${query}`);
            }}
          >
            Xonani yopish
          </Button>
        </div>
      </header>

      {/* Asosiy kuzatuv panjarasi */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-4 p-4 sm:p-6">
        {/* Video yozuv holat bannerlari (DESIGN.md) */}
        {yozuv.holat === "yozmoqda" && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-[13px] text-[#B91C1C]">
            <div className="flex items-center gap-2 font-medium">
              <Circle className="h-2.5 w-2.5 fill-[#B91C1C] text-[#B91C1C]" />
              <span>
                Dars panjarasi yozib olinmoqda ({taymerFormatla(yozuv.yozuvSoniya)}).
                Yozuv to&apos;xtatilgach Cloudflare R2 arxiviga saqlanadi.
              </span>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={yozuv.yozuvniToxtatish}
            >
              Yozuvni to&apos;xtatish
            </Button>
          </div>
        )}

        {yozuv.holat === "yuklanmoqda" && (
          <div className="flex items-center gap-2.5 rounded-[8px] border border-[#E5E7EB] bg-white px-4 py-3 text-[13px] text-[#111827]">
            <Loader2 className="h-4 w-4 animate-spin text-[#1E3A5F]" />
            <span>
              Video yozuv Cloudflare R2 omboriga yuklanmoqda. Sahifani yopmang...
            </span>
          </div>
        )}

        {yozuv.holat === "saqlandi" && yozuv.saqlanganYozuv && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-[13px] text-[#15803D]">
            <div className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Video yozuv saqlandi ({yozuv.saqlanganYozuv.fayl_nomi}) — 30 kun
                arxivda turadi.
              </span>
            </div>
            <Button asChild variant="secondary" size="sm">
              <Link href="/arxiv?saqlandi=1">Arxivda ko&apos;rish</Link>
            </Button>
          </div>
        )}

        {yozuv.holat === "xato" && yozuv.xato && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#B91C1C]">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{yozuv.xato}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {yozuv.qaytaYuklashMumkin && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void yozuv.qaytaYuklash()}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Qayta yuklash
                </Button>
              )}
              {yozuv.zaxiraFaylUrl && (
                <Button asChild variant="secondary" size="sm">
                  <a
                    href={yozuv.zaxiraFaylUrl}
                    download={`${xona.kod}-dars-yozuvi.webm`}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Kompyuterga saqlash
                  </a>
                </Button>
              )}
            </div>
          </div>
        )}
        {oquvchilar.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[8px] bg-[#F3F4F6] text-[#4B5563]">
                <Users className="h-6 w-6" />
              </div>
              <h2 className="font-heading text-[18px] font-semibold text-[#111827]">
                O&apos;quvchilar kutilmoqda
              </h2>
              <p className="mt-1 max-w-md text-[14px] text-[#4B5563]">
                O&apos;quvchilarga xona havolasini yuboring. Ular kirishi bilan
                har birining kamerasi va ekrani shu panjarada jonli ko&apos;rinadi.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <Button onClick={havolaniNusxala}>
                  {nusxalandi ? (
                    <>
                      <Check className="h-4 w-4" />
                      Havola nusxalandi
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      O&apos;quvchi havolasini nusxalash
                    </>
                  )}
                </Button>
              </div>
              <p className="mt-3 font-mono text-[12px] text-[#4B5563]">
                /xona/{xona.kod}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {oquvchilar.map((participant) => {
              const kamera = videoTracklar.find(
                (t) =>
                  t.participant.identity === participant.identity &&
                  t.source === Track.Source.Camera
              );
              const ekran = videoTracklar.find(
                (t) =>
                  t.participant.identity === participant.identity &&
                  t.source === Track.Source.ScreenShare
              );

              return (
                <OquvchiKartochka
                  key={participant.identity}
                  participant={participant}
                  kamera={kamera}
                  ekran={ekran}
                  kattalashtirilgan={kattalashtirilganId === participant.identity}
                  onKattalashtir={() =>
                    setKattalashtirilganId((joriy) =>
                      joriy === participant.identity
                        ? null
                        : participant.identity
                    )
                  }
                />
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export function KuzatuvPaneli({ xona }: KuzatuvPaneliProps) {
  const [ulanish, setUlanish] = useState<{
    token: string;
    url: string;
  } | null>(null);
  const [yuklanmoqda, setYuklanmoqda] = useState(true);
  const [xato, setXato] = useState<string | null>(null);

  async function panelgaUlanish() {
    setYuklanmoqda(true);
    setXato(null);
    try {
      const javob = await fetch("/api/livekit/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kod: xona.kod,
          ism: "O'qituvchi",
          rol: "oqituvchi",
        }),
      });
      const data = (await javob.json()) as {
        token?: string;
        url?: string;
        xato?: string;
      };
      if (!javob.ok || !data.token || !data.url) {
        setXato(data.xato ?? "Kuzatuv paneliga ulanib bo'lmadi.");
        return;
      }
      setUlanish({ token: data.token, url: data.url });
    } catch {
      setXato("Tarmoq xatosi. Internet aloqasini tekshirib qayta urinib ko'ring.");
    } finally {
      setYuklanmoqda(false);
    }
  }

  useEffect(() => {
    void panelgaUlanish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xona.kod]);

  if (yuklanmoqda) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F9FA]">
        <div className="flex items-center gap-2.5 text-[14px] text-[#4B5563]">
          <Loader2 className="h-5 w-5 animate-spin text-[#1E3A5F]" />
          Kuzatuv paneliga ulanilmoqda...
        </div>
      </main>
    );
  }

  if (xato || !ulanish) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F9FA] px-4">
        <Card className="w-full max-w-[480px]">
          <CardContent className="space-y-4 p-6">
            <h1 className="font-heading text-[18px] font-semibold text-[#111827]">
              Panelga ulanib bo&apos;lmadi
            </h1>
            <div className="rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#B91C1C]">
              {xato ?? "Noma'lum xato yuz berdi."}
            </div>
            <div className="flex items-center justify-between pt-2">
              <Button asChild variant="secondary">
                <Link href="/">Xonalar ro&apos;yxati</Link>
              </Button>
              <Button onClick={panelgaUlanish}>
                <RefreshCw className="h-4 w-4" />
                Qayta urinib ko&apos;ring
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <LiveKitRoom
      token={ulanish.token}
      serverUrl={ulanish.url}
      connect={true}
      video={true}
      audio={true}
      options={{
        videoCaptureDefaults: {
          resolution: VideoPresets.h540.resolution,
        },
      }}
      onError={(err) => setXato(`LiveKit xatosi: ${err.message}`)}
    >
      <PanelIchki xona={xona} />
    </LiveKitRoom>
  );
}
