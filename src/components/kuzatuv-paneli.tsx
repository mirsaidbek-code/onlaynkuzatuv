"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AudioTrack,
  isTrackReference,
  LiveKitRoom,
  useConnectionState,
  useDataChannel,
  useLocalParticipant,
  useParticipants,
  useTracks,
  VideoTrack,
  type TrackReference,
} from "@livekit/components-react";
import {
  ConnectionState,
  RemoteTrackPublication,
  Track,
  VideoPresets,
  VideoQuality,
  type Participant,
} from "livekit-client";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Camera,
  CameraOff,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  Download,
  History,
  Loader2,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Monitor,
  MonitorOff,
  PanelRight,
  RefreshCw,
  Square,
  UserCheck,
  UserMinus,
  Users,
  UserX,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useDarsYozuv } from "@/hooks/use-dars-yozuv";
import { xatoniQaydEt } from "@/lib/monitoring";
import type {
  Hodisa,
  HodisaTuri,
  Ishtirokchi,
  LiveKitMetadata,
  Xona,
} from "@/lib/types";

interface KuzatuvPaneliProps {
  xona: Xona;
}

type TezkorFiltr = "barchasi" | "ogohlantirish" | "uzilganlar";

interface JonliOgohlantirish {
  turi: HodisaTuri;
  matn: string;
  vaqt: number;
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

function soatDaqiqaFormatla(iso: string): string {
  const sana = new Date(iso);
  if (Number.isNaN(sana.getTime())) return "--:--";
  return sana.toLocaleTimeString("uz-UZ", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function hodisaNomi(turi: HodisaTuri): string {
  switch (turi) {
    case "oyna_almashdi":
      return "Oynani almashtirdi";
    case "kamera_ochdi":
      return "Kamera o'chdi";
    case "ekran_ochdi":
      return "Ekran o'chdi";
    case "internet_uzildi":
      return "Internet uzildi";
    case "chiqarildi":
      return "Xonadan chiqarildi";
    default:
      return turi;
  }
}

function OquvchiKartochka({
  participant,
  ishtirokchi,
  kamera,
  ekran,
  ogohlantirish,
  tanlangan,
  kattalashtirilgan,
  onTanlash,
  onKattalashtir,
  onChiqarish,
}: {
  participant: Participant;
  ishtirokchi?: Ishtirokchi;
  kamera?: TrackReference;
  ekran?: TrackReference;
  ogohlantirish?: JonliOgohlantirish;
  tanlangan: boolean;
  kattalashtirilgan: boolean;
  onTanlash: () => void;
  onKattalashtir: () => void;
  onChiqarish?: () => void;
}) {
  const kameraBor = Boolean(kamera);
  const ekranBor = Boolean(ekran);
  const mobilmi = ishtirokchi?.qurilma_turi === "telefon";

  const jiddiyOgohlantirish =
    Boolean(ogohlantirish) || !kameraBor;
  const ekranOgohlantirish = !mobilmi && !ekranBor;

  // DESIGN.md: miltillashsiz 2px yumshoq #B91C1C / #B45309 ramka
  const ramkaSinfi = jiddiyOgohlantirish
    ? "border-2 border-[#B91C1C]"
    : ekranOgohlantirish
      ? "border-2 border-[#B45309]"
      : tanlangan
        ? "border-2 border-[#1E3A5F]"
        : "border border-[#E5E7EB]";

  const holatBadge = ogohlantirish
    ? { matn: hodisaNomi(ogohlantirish.turi), variant: "xato" as const }
    : !kameraBor
      ? { matn: "Kamera o'chiq", variant: "xato" as const }
      : ekranOgohlantirish
        ? { matn: "Ekran ulashilmagan", variant: "ogohlantirish" as const }
        : { matn: mobilmi ? "Faol (Mobil)" : "Faol", variant: "muvaffaqiyat" as const };

  return (
    <div
      onClick={onTanlash}
      className={`flex cursor-pointer flex-col overflow-hidden rounded-[8px] bg-white transition-colors ${ramkaSinfi} ${
        kattalashtirilgan ? "col-span-full" : ""
      }`}
    >
      {/* Kamera va ekran tasvirlari yonma-yon (spotlight'da katta ko'rinish) */}
      <div
        className={`grid gap-1 bg-[#111827] p-1 ${
          kattalashtirilgan
            ? "grid-cols-1 md:grid-cols-3"
            : "grid-cols-2"
        }`}
      >
        {/* Ekran oynasi (spotlight'da 2 ustun egallaydi) */}
        <div
          className={`relative aspect-video overflow-hidden rounded-[4px] bg-[#1F2937] ${
            kattalashtirilgan ? "md:order-2 md:col-span-2" : "order-2"
          }`}
        >
          {ekran ? (
            <VideoTrack
              trackRef={ekran}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 px-2 text-center text-[#9CA3AF]">
              <MonitorOff className="h-5 w-5" />
              <span className="text-[11px]">
                {mobilmi ? "Mobil rejim" : "Ekran yo'q"}
              </span>
            </div>
          )}
          <span className="absolute top-1.5 left-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
            Ekran
          </span>
        </div>

        {/* Kamera oynasi */}
        <div
          className={`relative aspect-video overflow-hidden rounded-[4px] bg-[#1F2937] ${
            kattalashtirilgan ? "md:order-1" : "order-1"
          }`}
        >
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
      </div>

      {/* Pastki satr: ism, holat nishoni va amallar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <div className="min-w-0">
          <div className="truncate font-heading text-[14px] font-medium text-[#111827]">
            {participant.name || ishtirokchi?.ism || participant.identity}
          </div>
          {ogohlantirish && (
            <div className="truncate text-[11px] font-medium text-[#B91C1C]">
              {ogohlantirish.matn}
            </div>
          )}
        </div>

        <div
          className="flex shrink-0 items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <Badge variant={holatBadge.variant}>{holatBadge.matn}</Badge>
          <button
            type="button"
            onClick={onKattalashtir}
            title={kattalashtirilgan ? "Kichraytirish" : "Kattalashtirish (Spotlight)"}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]"
          >
            {kattalashtirilgan ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
          {onChiqarish && (
            <button
              type="button"
              onClick={onChiqarish}
              title="O'quvchini xonadan chiqarish"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border border-[#E5E7EB] text-[#B91C1C] hover:bg-[#FEF2F2]"
            >
              <UserMinus className="h-3.5 w-3.5" />
            </button>
          )}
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
  const connectionState = useConnectionState();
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
  const [tanlanganId, setTanlanganId] = useState<string | null>(null);
  const [filtr, setFiltr] = useState<TezkorFiltr>("barchasi");
  const [yonPanelOchiq, setYonPanelOchiq] = useState(true);
  const [yopilmoqda, setYopilmoqda] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [ishtirokchilar, setIshtirokchilar] = useState<Ishtirokchi[]>([]);
  const [hodisalar, setHodisalar] = useState<Hodisa[]>([]);
  const [amalYuklanmoqdaId, setAmalYuklanmoqdaId] = useState<string | null>(
    null
  );
  const [jonliOgohlantirishlar, setJonliOgohlantirishlar] = useState<
    Record<string, JonliOgohlantirish>
  >({});

  const toastKorsat = useCallback((matn: string) => {
    setToast(matn);
    setTimeout(() => {
      setToast((joriy) => (joriy === matn ? null : joriy));
    }, 2800);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setSoniya((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // Kutish ro'yxati va hodisalar jurnalini serverdan olish (har 3 soniyada)
  const malumotlarniYangila = useCallback(async () => {
    try {
      const [ishJavob, hodJavob] = await Promise.all([
        fetch(`/api/xonalar/${encodeURIComponent(xona.kod)}/ishtirokchilar`, {
          cache: "no-store",
        }),
        fetch(`/api/xonalar/${encodeURIComponent(xona.kod)}/hodisalar`, {
          cache: "no-store",
        }),
      ]);

      if (ishJavob.ok) {
        const ishData = (await ishJavob.json()) as {
          ishtirokchilar?: Ishtirokchi[];
        };
        if (ishData.ishtirokchilar) {
          setIshtirokchilar(ishData.ishtirokchilar);
        }
      }

      if (hodJavob.ok) {
        const hodData = (await hodJavob.json()) as { hodisalar?: Hodisa[] };
        if (hodData.hodisalar) {
          setHodisalar(hodData.hodisalar);
        }
      }
    } catch {
      // Vaqtinchalik tarmoq xatosi
    }
  }, [xona.kod]);

  useEffect(() => {
    void malumotlarniYangila();
    const interval = setInterval(() => void malumotlarniYangila(), 3000);
    return () => clearInterval(interval);
  }, [malumotlarniYangila]);

  // Real vaqtda (2 soniyadan tez) LiveKit DataChannel orqali qoidabuzarlik signallarini qabul qilish
  useDataChannel("qoidabuzarlik", (msg) => {
    try {
      const text = new TextDecoder().decode(msg.payload);
      const data = JSON.parse(text) as {
        turi?: HodisaTuri;
        ishtirokchiId?: string;
        ishtirokchiIsmi?: string;
        identity?: string;
        tafsilot?: string;
        vaqt?: string;
      };
      if (!data.turi || !data.identity) return;

      const matn = data.tafsilot || hodisaNomi(data.turi);
      setJonliOgohlantirishlar((oldingi) => ({
        ...oldingi,
        [data.identity!]: {
          turi: data.turi!,
          matn,
          vaqt: Date.now(),
        },
      }));

      const yangiHodisa: Hodisa = {
        id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        xona_id: xona.id,
        ishtirokchi_id: data.ishtirokchiId ?? null,
        ishtirokchi_ismi: data.ishtirokchiIsmi ?? "O'quvchi",
        turi: data.turi,
        tafsilot: matn,
        yaratilgan_vaqt: data.vaqt ?? new Date().toISOString(),
      };
      setHodisalar((oldingi) => [yangiHodisa, ...oldingi].slice(0, 200));
      toastKorsat(
        `${yangiHodisa.ishtirokchi_ismi}: ${hodisaNomi(data.turi)}`
      );
    } catch {
      // Noto'g'ri formatdagi xabarni e'tiborsiz qoldiramiz
    }
  });

  // 45 soniyadan eski qizil ramka ogohlantirishini avtomatik yumshatish
  useEffect(() => {
    const t = setInterval(() => {
      const hozir = Date.now();
      setJonliOgohlantirishlar((oldingi) => {
        const yangi: Record<string, JonliOgohlantirish> = {};
        let ozgardi = false;
        for (const [k, v] of Object.entries(oldingi)) {
          if (hozir - v.vaqt < 45_000) {
            yangi[k] = v;
          } else {
            ozgardi = true;
          }
        }
        return ozgardi ? yangi : oldingi;
      });
    }, 5000);
    return () => clearInterval(t);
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

  // Simulcast / Adaptive bitrate: panjarada LOW, spotlight kattalashtirilganda HIGH sifat
  useEffect(() => {
    for (const participant of oquvchilar) {
      const sifat =
        kattalashtirilganId === participant.identity
          ? VideoQuality.HIGH
          : VideoQuality.LOW;
      for (const pub of participant.trackPublications.values()) {
        if (
          pub instanceof RemoteTrackPublication &&
          (pub.source === Track.Source.Camera ||
            pub.source === Track.Source.ScreenShare)
        ) {
          pub.setVideoQuality(sifat);
        }
      }
    }
  }, [oquvchilar, kattalashtirilganId]);

  const ishtirokchiByIdentity = useMemo(() => {
    const map = new Map<string, Ishtirokchi>();
    for (const i of ishtirokchilar) {
      if (i.livekit_identity) {
        map.set(i.livekit_identity, i);
      }
    }
    return map;
  }, [ishtirokchilar]);

  const kutayotganlar = useMemo(
    () => ishtirokchilar.filter((i) => i.holat === "kutishda"),
    [ishtirokchilar]
  );

  const qabulQilinganlar = useMemo(
    () => ishtirokchilar.filter((i) => i.holat === "qabul_qilindi"),
    [ishtirokchilar]
  );

  const faolIdentitylar = useMemo(
    () => new Set(oquvchilar.map((p) => p.identity)),
    [oquvchilar]
  );

  const uzilganOquvchilar = useMemo(
    () =>
      qabulQilinganlar.filter(
        (i) => i.livekit_identity && !faolIdentitylar.has(i.livekit_identity)
      ),
    [qabulQilinganlar, faolIdentitylar]
  );

  const ogohlantirishliOquvchilar = useMemo(
    () =>
      oquvchilar.filter((p) => {
        const kameraBor = videoTracklar.some(
          (t) =>
            t.participant.identity === p.identity &&
            t.source === Track.Source.Camera
        );
        const ekranBor = videoTracklar.some(
          (t) =>
            t.participant.identity === p.identity &&
            t.source === Track.Source.ScreenShare
        );
        const ish = ishtirokchiByIdentity.get(p.identity);
        const mobilmi = ish?.qurilma_turi === "telefon";
        return (
          Boolean(jonliOgohlantirishlar[p.identity]) ||
          !kameraBor ||
          (!mobilmi && !ekranBor)
        );
      }),
    [oquvchilar, videoTracklar, ishtirokchiByIdentity, jonliOgohlantirishlar]
  );

  const korsatiladiganOquvchilar = useMemo(() => {
    if (filtr === "ogohlantirish") return ogohlantirishliOquvchilar;
    if (filtr === "uzilganlar") return [];
    return oquvchilar;
  }, [filtr, oquvchilar, ogohlantirishliOquvchilar]);

  async function ishtirokchiHolatiniOzgartir(
    ishtirokchiId: string,
    holat: "qabul_qilindi" | "rad_etildi" | "chiqarildi",
    ism: string
  ) {
    setAmalYuklanmoqdaId(ishtirokchiId);
    try {
      const javob = await fetch(
        `/api/xonalar/${encodeURIComponent(xona.kod)}/ishtirokchilar/${encodeURIComponent(ishtirokchiId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ holat }),
        }
      );
      if (!javob.ok) {
        const err = (await javob.json()) as { xato?: string };
        toastKorsat(err.xato ?? "Amalni bajarib bo'lmadi.");
        return;
      }
      if (holat === "qabul_qilindi") {
        toastKorsat(`${ism} xonaga qabul qilindi`);
      } else if (holat === "rad_etildi") {
        toastKorsat(`${ism} so'rovi rad etildi`);
      } else {
        toastKorsat(`${ism} xonadan chiqarildi`);
        setKattalashtirilganId(null);
        setTanlanganId(null);
      }
      await malumotlarniYangila();
    } catch {
      toastKorsat("Tarmoq xatosi yuz berdi.");
    } finally {
      setAmalYuklanmoqdaId(null);
    }
  }

  async function xonaniYopish() {
    if (yozuv.holat === "yozmoqda") {
      yozuv.yozuvniToxtatish();
      return;
    }
    setYopilmoqda(true);
    try {
      const yakuniyHolat = yozuv.saqlanganYozuv ? "yozuv_tayyor" : "yakunlandi";
      await fetch(`/api/xonalar/${encodeURIComponent(xona.kod)}/holat`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ holat: yakuniyHolat }),
      });
    } catch {
      // Xato bo'lsa ham arxivga o'tamiz
    } finally {
      setYopilmoqda(false);
    }

    const query = yozuv.saqlanganYozuv
      ? `?saqlandi=1&xona=${encodeURIComponent(xona.kod)}`
      : `?yopildi=1&xona=${encodeURIComponent(xona.kod)}`;
    router.push(`/arxiv${query}`);
  }

  async function havolaniNusxala() {
    const manzil = `${window.location.origin}/xona/${xona.kod}`;
    try {
      await navigator.clipboard.writeText(manzil);
      setNusxalandi(true);
      toastKorsat("O'quvchi havolasi nusxalandi");
      setTimeout(() => setNusxalandi(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  const tanlanganParticipant = tanlanganId
    ? oquvchilar.find((p) => p.identity === tanlanganId) ?? null
    : null;
  const tanlanganIshtirokchi = tanlanganId
    ? ishtirokchiByIdentity.get(tanlanganId) ?? null
    : null;

  const qaytaUlanmoqda = connectionState === ConnectionState.Reconnecting;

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
      <header className="sticky top-0 z-30 flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] bg-white px-3 py-2 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button asChild variant="ghost" size="icon" title="Xonalar ro'yxati">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate font-heading text-[15px] font-semibold text-[#111827] sm:text-[16px]">
                {xona.nomi}
              </h1>
              <Badge variant="asosiy" className="hidden sm:inline-flex">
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
            {kutayotganlar.length > 0 && (
              <Badge variant="ogohlantirish" className="tabular-nums">
                {kutayotganlar.length} kutmoqda
              </Badge>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <Button variant="secondary" size="sm" onClick={havolaniNusxala}>
            {nusxalandi ? (
              <>
                <Check className="h-4 w-4 text-[#15803D]" />
                <span className="hidden sm:inline">Nusxalandi</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span className="hidden sm:inline">Havolani nusxalash</span>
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
            <span className="hidden lg:inline">Kamera</span>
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
            <span className="hidden lg:inline">Mikrofon</span>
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
            <span className="hidden lg:inline">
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

          {/* Video yozuv tugmasi */}
          {yozuv.holat === "yozmoqda" ? (
            <Button
              variant="destructive"
              size="sm"
              onClick={yozuv.yozuvniToxtatish}
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span className="tabular-nums">
                {taymerFormatla(yozuv.yozuvSoniya)}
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
              <span className="hidden sm:inline">Yozuvni boshlash</span>
            </Button>
          )}

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setYonPanelOchiq((v) => !v)}
            title="Yon panelni ochish/yopish"
          >
            <PanelRight className="h-4 w-4" />
            {kutayotganlar.length > 0 && (
              <span className="rounded-full bg-[#B45309] px-1.5 text-[11px] font-semibold text-white tabular-nums">
                {kutayotganlar.length}
              </span>
            )}
          </Button>

          <Button
            variant="destructive"
            size="sm"
            disabled={yozuv.holat === "yuklanmoqda" || yopilmoqda}
            onClick={() => void xonaniYopish()}
          >
            {yopilmoqda && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Xonani yopish
          </Button>
        </div>
      </header>

      {/* Asosiy ish maydoni + 320px Yon panel (DESIGN.md Right Inspector Drawer) */}
      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto max-w-[1200px] space-y-4">
            {qaytaUlanmoqda && (
              <div className="flex items-center gap-2.5 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-[13px] font-medium text-[#B91C1C]">
                <WifiOff className="h-4 w-4 shrink-0" />
                Internet uzildi. Qayta ulanilmoqda...
              </div>
            )}

            {/* Video yozuv holat bannerlari */}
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

            {/* Tezkor filtrlar (DESIGN.md Quick Filters) */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    {
                      id: "barchasi",
                      matn: `Barchasi (${oquvchilar.length})`,
                    },
                    {
                      id: "ogohlantirish",
                      matn: `Ogohlantirish bor (${ogohlantirishliOquvchilar.length})`,
                    },
                    {
                      id: "uzilganlar",
                      matn: `Uzilganlar (${uzilganOquvchilar.length})`,
                    },
                  ] as const
                ).map((item) => {
                  const faol = filtr === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFiltr(item.id)}
                      className={`cursor-pointer rounded-[6px] px-3 py-1.5 text-[13px] font-medium tabular-nums transition-colors ${
                        faol
                          ? "bg-[#1E3A5F] text-white"
                          : "border border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F3F4F6]"
                      }`}
                    >
                      {item.matn}
                    </button>
                  );
                })}
              </div>

              {kattalashtirilganId && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setKattalashtirilganId(null)}
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                  Panjaraga qaytish
                </Button>
              )}
            </div>

            {/* Uzilganlar filtri ko'rinishi */}
            {filtr === "uzilganlar" ? (
              uzilganOquvchilar.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center text-[14px] text-[#4B5563]">
                    Hozircha uzilgan o&apos;quvchilar yo&apos;q.
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {uzilganOquvchilar.map((ish) => (
                    <Card key={ish.id} className="border-2 border-[#B91C1C]">
                      <CardContent className="flex items-center justify-between gap-3 p-4">
                        <div className="min-w-0">
                          <div className="truncate font-heading text-[15px] font-medium text-[#111827]">
                            {ish.ism}
                          </div>
                          <div className="text-[12px] text-[#4B5563]">
                            {ish.qurilma_turi === "telefon" ? "Telefon" : "Noutbuk"} ·
                            Aloqa uzilgan
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="xato">Uzildi</Badge>
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={amalYuklanmoqdaId === ish.id}
                            onClick={() =>
                              void ishtirokchiHolatiniOzgartir(
                                ish.id,
                                "chiqarildi",
                                ish.ism
                              )
                            }
                          >
                            Chiqarish
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )
            ) : korsatiladiganOquvchilar.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[8px] bg-[#F3F4F6] text-[#4B5563]">
                    <Users className="h-6 w-6" />
                  </div>
                  <h2 className="font-heading text-[18px] font-semibold text-[#111827]">
                    {filtr === "ogohlantirish"
                      ? "Ogohlantirishli o'quvchilar yo'q"
                      : "O'quvchilar kutilmoqda"}
                  </h2>
                  <p className="mt-1 max-w-md text-[14px] text-[#4B5563]">
                    {filtr === "ogohlantirish"
                      ? "Barcha ulangan o'quvchilarning kamerasi va ekrani normal ishlamoqda."
                      : "O'quvchilarga xona havolasini yuboring. Ular avval kutish ro'yxatiga tushadi, siz qabul qilgach panjarada ko'rinadi."}
                  </p>
                  {filtr === "barchasi" && (
                    <>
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
                    </>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {korsatiladiganOquvchilar.map((participant) => {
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
                  const ish = ishtirokchiByIdentity.get(participant.identity);

                  return (
                    <OquvchiKartochka
                      key={participant.identity}
                      participant={participant}
                      ishtirokchi={ish}
                      kamera={kamera}
                      ekran={ekran}
                      ogohlantirish={jonliOgohlantirishlar[participant.identity]}
                      tanlangan={tanlanganId === participant.identity}
                      kattalashtirilgan={
                        kattalashtirilganId === participant.identity
                      }
                      onTanlash={() => setTanlanganId(participant.identity)}
                      onKattalashtir={() => {
                        setTanlanganId(participant.identity);
                        setKattalashtirilganId((joriy) =>
                          joriy === participant.identity
                            ? null
                            : participant.identity
                        );
                      }}
                      onChiqarish={
                        ish
                          ? () =>
                              void ishtirokchiHolatiniOzgartir(
                                ish.id,
                                "chiqarildi",
                                ish.ism
                              )
                          : undefined
                      }
                    />
                  );
                })}
              </div>
            )}
          </div>
        </main>

        {/* 320px Yon panel (DESIGN.md Right Inspector Drawer) */}
        {yonPanelOchiq && (
          <aside className="fixed inset-y-14 right-0 z-20 flex w-[320px] max-w-[90vw] flex-col border-l border-[#E5E7EB] bg-white shadow-[0_4px_16px_rgba(17,24,39,0.08)] xl:static xl:inset-auto xl:shadow-none">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-3">
              <span className="font-heading text-[15px] font-semibold text-[#111827]">
                Kuzatuv yordamchisi
              </span>
              <button
                type="button"
                onClick={() => setYonPanelOchiq(false)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] text-[#4B5563] hover:bg-[#F3F4F6] xl:hidden"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 divide-y divide-[#E5E7EB] overflow-y-auto">
              {/* 1-bo'lim: Kutish ro'yxati */}
              <section className="p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="flex items-center gap-1.5 font-heading text-[14px] font-semibold text-[#111827]">
                    <Clock className="h-4 w-4 text-[#B45309]" />
                    Kutish ro&apos;yxati
                  </h2>
                  <Badge
                    variant={kutayotganlar.length > 0 ? "ogohlantirish" : "neytral"}
                    className="tabular-nums"
                  >
                    {kutayotganlar.length}
                  </Badge>
                </div>

                {kutayotganlar.length === 0 ? (
                  <p className="text-[13px] text-[#4B5563]">
                    Hozircha kutayotgan o&apos;quvchilar yo&apos;q.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {kutayotganlar.map((ish) => (
                      <div
                        key={ish.id}
                        className="rounded-[8px] border border-[#E5E7EB] bg-[#F8F9FA] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-heading text-[14px] font-medium text-[#111827]">
                            {ish.ism}
                          </span>
                          <span className="shrink-0 text-[11px] text-[#4B5563]">
                            {ish.qurilma_turi === "telefon" ? "Telefon" : "Noutbuk"}
                          </span>
                        </div>
                        <div className="mt-2.5 flex items-center gap-2">
                          <Button
                            size="sm"
                            className="flex-1"
                            disabled={amalYuklanmoqdaId === ish.id}
                            onClick={() =>
                              void ishtirokchiHolatiniOzgartir(
                                ish.id,
                                "qabul_qilindi",
                                ish.ism
                              )
                            }
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            Qabul qilish
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={amalYuklanmoqdaId === ish.id}
                            onClick={() =>
                              void ishtirokchiHolatiniOzgartir(
                                ish.id,
                                "rad_etildi",
                                ish.ism
                              )
                            }
                          >
                            <UserX className="h-3.5 w-3.5" />
                            Rad etish
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* 2-bo'lim: Tanlangan o'quvchi */}
              <section className="p-4">
                <h2 className="mb-3 font-heading text-[14px] font-semibold text-[#111827]">
                  Tanlangan o&apos;quvchi
                </h2>
                {tanlanganParticipant ? (
                  <div className="space-y-3 rounded-[8px] border border-[#E5E7EB] bg-[#F8F9FA] p-3">
                    <div>
                      <div className="font-heading text-[15px] font-medium text-[#111827]">
                        {tanlanganParticipant.name ||
                          tanlanganIshtirokchi?.ism ||
                          tanlanganParticipant.identity}
                      </div>
                      <div className="mt-0.5 text-[12px] text-[#4B5563]">
                        {tanlanganIshtirokchi?.qurilma_turi === "telefon"
                          ? "Telefon (frontal kamera)"
                          : "Noutbuk (kamera + ekran)"}
                      </div>
                    </div>

                    {jonliOgohlantirishlar[tanlanganParticipant.identity] && (
                      <div className="rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-2 text-[12px] text-[#B91C1C]">
                        {
                          jonliOgohlantirishlar[tanlanganParticipant.identity]
                            .matn
                        }
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="flex-1"
                        onClick={() =>
                          setKattalashtirilganId((joriy) =>
                            joriy === tanlanganParticipant.identity
                              ? null
                              : tanlanganParticipant.identity
                          )
                        }
                      >
                        {kattalashtirilganId === tanlanganParticipant.identity ? (
                          <>
                            <Minimize2 className="h-3.5 w-3.5" />
                            Kichraytirish
                          </>
                        ) : (
                          <>
                            <Maximize2 className="h-3.5 w-3.5" />
                            Kattalashtirish
                          </>
                        )}
                      </Button>
                      {tanlanganIshtirokchi && (
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={amalYuklanmoqdaId === tanlanganIshtirokchi.id}
                          onClick={() =>
                            void ishtirokchiHolatiniOzgartir(
                              tanlanganIshtirokchi.id,
                              "chiqarildi",
                              tanlanganIshtirokchi.ism
                            )
                          }
                        >
                          <UserMinus className="h-3.5 w-3.5" />
                          Chiqarish
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-[13px] text-[#4B5563]">
                    Batafsil ko&apos;rish uchun panjaradan o&apos;quvchi kartasini
                    bosing.
                  </p>
                )}
              </section>

              {/* 3-bo'lim: Hodisalar jurnali */}
              <section className="p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="flex items-center gap-1.5 font-heading text-[14px] font-semibold text-[#111827]">
                    <History className="h-4 w-4 text-[#1E3A5F]" />
                    Hodisalar jurnali
                  </h2>
                  <Badge
                    variant={hodisalar.length > 0 ? "xato" : "neytral"}
                    className="tabular-nums"
                  >
                    {hodisalar.length}
                  </Badge>
                </div>

                {hodisalar.length === 0 ? (
                  <p className="text-[13px] text-[#4B5563]">
                    Hozircha qoidabuzarlik qayd etilmagan.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#E5E7EB]">
                    {hodisalar.map((h) => (
                      <li key={h.id}>
                        <button
                          type="button"
                          onClick={() => {
                            const mos = ishtirokchilar.find(
                              (i) =>
                                i.id === h.ishtirokchi_id ||
                                i.ism === h.ishtirokchi_ismi
                            );
                            if (mos?.livekit_identity) {
                              setTanlanganId(mos.livekit_identity);
                              setKattalashtirilganId(mos.livekit_identity);
                            }
                          }}
                          className="flex w-full cursor-pointer items-start gap-2.5 py-2.5 text-left hover:bg-[#F8F9FA]"
                        >
                          <span className="shrink-0 pt-0.5 text-[12px] font-medium tabular-nums text-[#4B5563]">
                            {soatDaqiqaFormatla(h.yaratilgan_vaqt)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#B91C1C]" />
                              <span className="truncate text-[13px] font-medium text-[#111827]">
                                {h.ishtirokchi_ismi}
                              </span>
                            </div>
                            <div className="mt-0.5 text-[12px] text-[#4B5563]">
                              {h.tafsilot || hodisaNomi(h.turi)}
                            </div>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </aside>
        )}
      </div>

      {toast && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-50 rounded-[8px] bg-[#111827] px-4 py-2.5 text-[13px] font-medium text-white shadow-sm"
        >
          {toast}
        </div>
      )}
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
        const xatoMatn = data.xato ?? "Kuzatuv paneliga ulanib bo'lmadi.";
        xatoniQaydEt({
          manba: "livekit_ulanish",
          xabar: xatoMatn,
          xonaKod: xona.kod,
          tafsilot: { rol: "oqituvchi", status: javob.status },
        });
        setXato(xatoMatn);
        return;
      }
      setUlanish({ token: data.token, url: data.url });
    } catch {
      xatoniQaydEt({
        manba: "livekit_ulanish",
        xabar: "O'qituvchi panelida token olishda tarmoq xatosi",
        xonaKod: xona.kod,
        tafsilot: { rol: "oqituvchi" },
      });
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
        adaptiveStream: true,
        dynacast: true,
        videoCaptureDefaults: {
          resolution: VideoPresets.h540.resolution,
        },
        publishDefaults: {
          simulcast: true,
        },
      }}
      onError={(err) => {
        xatoniQaydEt({
          manba: "livekit_ulanish",
          xabar: err.message || "LiveKit ulanish xatosi",
          xonaKod: xona.kod,
          tafsilot: { rol: "oqituvchi" },
        });
        setXato(`LiveKit xatosi: ${err.message}`);
      }}
    >
      <PanelIchki xona={xona} />
    </LiveKitRoom>
  );
}
