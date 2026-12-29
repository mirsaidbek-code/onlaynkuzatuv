"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  AudioTrack,
  isTrackReference,
  LiveKitRoom,
  useConnectionState,
  useLocalParticipant,
  useRemoteParticipants,
  useTracks,
  VideoTrack,
} from "@livekit/components-react";
import {
  ConnectionState,
  RemoteTrackPublication,
  Track,
  VideoPresets,
  type Participant,
} from "livekit-client";
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Clock,
  Loader2,
  LogOut,
  Mic,
  MicOff,
  Monitor,
  MonitorOff,
  ShieldCheck,
  Smartphone,
  WifiOff,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { xatoniQaydEt } from "@/lib/monitoring";
import type {
  HodisaTuri,
  IshtirokchiHolat,
  LiveKitMetadata,
  Xona,
  XonaHolat,
} from "@/lib/types";

interface OquvchiXonaProps {
  xona: Xona;
}

const YOPILGAN_HOLATLAR: readonly XonaHolat[] = [
  "yakunlandi",
  "yozuv_tayyor",
  "muddati_otdi",
];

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
  ishtirokchiId,
  ekranQollabQuvvatlanadi,
  onChiqish,
  onHolatOzgardi,
}: {
  xona: Xona;
  ism: string;
  ishtirokchiId: string;
  ekranQollabQuvvatlanadi: boolean;
  onChiqish: () => void;
  onHolatOzgardi: (holat: "chiqarildi" | "yopildi") => void;
}) {
  const {
    localParticipant,
    isCameraEnabled,
    isMicrophoneEnabled,
    isScreenShareEnabled,
  } = useLocalParticipant();
  const remoteParticipants = useRemoteParticipants();
  const connectionState = useConnectionState();

  const [ekranXato, setEkranXato] = useState<string | null>(null);
  const [kameraYuklanmoqda, setKameraYuklanmoqda] = useState(false);
  const [ogohlantirishXabari, setOgohlantirishXabari] = useState<string | null>(
    null
  );

  // Qoidabuzarlik detektori uchun holat ref'lari
  const tayyorRef = useRef(false);
  const ekranUlashilganEdiRef = useRef(false);
  const oldingiKameraRef = useRef<boolean>(true);
  const oldingiEkranRef = useRef<boolean>(false);
  const oynaYashirinVaqtRef = useRef<number | null>(null);
  const oxirgiHodisaVaqtRef = useRef<Record<string, number>>({});

  // Dastlabki 3 soniyada qurilma ishga tushishini kutamiz (soxta ogohlantirish chiqmasligi uchun)
  useEffect(() => {
    const t = setTimeout(() => {
      tayyorRef.current = true;
      oldingiKameraRef.current = isCameraEnabled;
      oldingiEkranRef.current = isScreenShareEnabled;
    }, 3000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hodisaYubor = useCallback(
    async (turi: HodisaTuri, tafsilot: string) => {
      const hozir = Date.now();
      const oxirgi = oxirgiHodisaVaqtRef.current[turi] ?? 0;
      if (hozir - oxirgi < 3000) return;
      oxirgiHodisaVaqtRef.current[turi] = hozir;

      const payload = {
        turi,
        ishtirokchiId,
        ishtirokchiIsmi: ism,
        identity: localParticipant.identity,
        tafsilot,
        vaqt: new Date().toISOString(),
      };

      // 1) Real vaqtda LiveKit DataChannel orqali o'qituvchiga 1 soniyadan kam vaqtda yetkazish
      try {
        const bytes = new TextEncoder().encode(JSON.stringify(payload));
        await localParticipant.publishData(bytes, {
          reliable: true,
          topic: "qoidabuzarlik",
        });
      } catch {
        // Ulanish uzilgan bo'lsa ham bazaga yozishga urinib ko'ramiz
      }

      // 2) Supabase `hodisalar` jadvaliga saqlash
      try {
        await fetch(`/api/xonalar/${encodeURIComponent(xona.kod)}/hodisalar`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ishtirokchiId,
            ishtirokchiIsmi: ism,
            turi,
            tafsilot,
          }),
        });
      } catch {
        // Tarmoq uzilgan bo'lsa e'tiborsiz qoldiramiz
      }
    },
    [ishtirokchiId, ism, localParticipant, xona.kod]
  );

  // 1) Boshqa tab yoki oynaga o'tishni aniqlash (`visibilitychange` + `blur`)
  useEffect(() => {
    function handleVisibility() {
      if (document.hidden) {
        oynaYashirinVaqtRef.current = Date.now();
        setOgohlantirishXabari(
          "Boshqa oyna yoki sahifaga o'tdingiz — bu holat o'qituvchi jurnaliga yozildi."
        );
        void hodisaYubor("oyna_almashdi", "Boshqa tab yoki ilovaga o'tdi");
      } else if (oynaYashirinVaqtRef.current) {
        const soniya = Math.max(
          1,
          Math.round((Date.now() - oynaYashirinVaqtRef.current) / 1000)
        );
        oynaYashirinVaqtRef.current = null;
        if (soniya >= 2) {
          void hodisaYubor(
            "oyna_almashdi",
            `Dars oynasiga qaytdi (${soniya} soniya tashqarida bo'ldi)`
          );
        }
      }
    }

    function handleBlur() {
      if (!document.hidden) {
        oynaYashirinVaqtRef.current = oynaYashirinVaqtRef.current ?? Date.now();
        setOgohlantirishXabari(
          "Dars oynasidan tashqariga o'tdingiz — bu holat o'qituvchiga bildirildi."
        );
        void hodisaYubor("oyna_almashdi", "Dars oynasi fokusdan chiqdi");
      }
    }

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
    };
  }, [hodisaYubor]);

  // 2) Kamera o'chirilishini aniqlash
  useEffect(() => {
    if (!tayyorRef.current) return;
    if (oldingiKameraRef.current && !isCameraEnabled) {
      setOgohlantirishXabari(
        "Kamerangiz o'chirildi — o'qituvchiga ogohlantirish yuborildi."
      );
      void hodisaYubor("kamera_ochdi", "O'quvchi kamerani o'chirdi");
    }
    oldingiKameraRef.current = isCameraEnabled;
  }, [isCameraEnabled, hodisaYubor]);

  // 3) Ekran ulashish to'xtatilishini aniqlash
  useEffect(() => {
    if (isScreenShareEnabled) {
      ekranUlashilganEdiRef.current = true;
    }
    if (!tayyorRef.current || !ekranQollabQuvvatlanadi) {
      oldingiEkranRef.current = isScreenShareEnabled;
      return;
    }
    if (
      ekranUlashilganEdiRef.current &&
      oldingiEkranRef.current &&
      !isScreenShareEnabled
    ) {
      setOgohlantirishXabari(
        "Ekran ulashish to'xtatildi — o'qituvchiga ogohlantirish yuborildi."
      );
      void hodisaYubor("ekran_ochdi", "O'quvchi ekran ulashishni to'xtatdi");
    }
    oldingiEkranRef.current = isScreenShareEnabled;
  }, [isScreenShareEnabled, ekranQollabQuvvatlanadi, hodisaYubor]);

  // 4) Internet uzilishini aniqlash
  useEffect(() => {
    if (connectionState === ConnectionState.Reconnecting) {
      void hodisaYubor("internet_uzildi", "Internet aloqasi uzildi, qayta ulanilmoqda");
    }
  }, [connectionState, hodisaYubor]);

  // 5) O'qituvchi chiqarganini yoki xonani yopganini fon rejimida tekshirish
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const javob = await fetch(
          `/api/xonalar/${encodeURIComponent(xona.kod)}/ishtirokchilar/${encodeURIComponent(ishtirokchiId)}`,
          { cache: "no-store" }
        );
        if (!javob.ok) return;
        const data = (await javob.json()) as {
          holat?: IshtirokchiHolat;
          xonaHolat?: XonaHolat;
        };
        if (data.xonaHolat && YOPILGAN_HOLATLAR.includes(data.xonaHolat)) {
          onHolatOzgardi("yopildi");
        } else if (data.holat === "chiqarildi") {
          onHolatOzgardi("chiqarildi");
        }
      } catch {
        // Vaqtinchalik tarmoq uzilishi — qayta ulanishni buzmaymiz
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [xona.kod, ishtirokchiId, onHolatOzgardi]);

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
      setEkranXato(
        "Bu mobil brauzerda ekran ulashish cheklangan. Frontal kamera va oyna nazorati bilan darsni davom ettirishingiz mumkin."
      );
      return;
    }
    try {
      await localParticipant.setScreenShareEnabled(!isScreenShareEnabled, {
        audio: false,
        resolution: { width: 1280, height: 720, frameRate: 12 },
      });
    } catch {
      setEkranXato(
        "Ekran ulashish bekor qilindi yoki ruxsat berilmadi. Qayta urinib ko'ring."
      );
    }
  }

  const qaytaUlanmoqda = connectionState === ConnectionState.Reconnecting;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA]">
      {/* O'qituvchi audiosi (faqat o'qituvchiniki) */}
      {oqituvchiAudiosi.map((audioTrack) => (
        <AudioTrack key={audioTrack.publication.trackSid} trackRef={audioTrack} />
      ))}

      {/* Yuqori holat satri — 56px, telefon va noutbukka mos */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-2 border-b border-[#E5E7EB] bg-white px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#1E3A5F] text-white">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="truncate font-heading text-[14px] font-semibold text-[#111827] sm:text-[15px]">
              {xona.nomi}
            </div>
            <div className="truncate text-[12px] text-[#4B5563]">
              O&apos;quvchi: {ism}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Badge variant="muvaffaqiyat" className="hidden sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-[#15803D]" />
            Kuzatuv faol
          </Badge>
          <Button variant="destructive" size="sm" onClick={onChiqish}>
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Darsdan chiqish</span>
            <span className="sm:hidden">Chiqish</span>
          </Button>
        </div>
      </header>

      {/* Asosiy dars oynasi — faqat o'qituvchi */}
      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-3 p-3 sm:gap-4 sm:p-6">
        {qaytaUlanmoqda && (
          <div className="flex items-center gap-2.5 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-[13px] font-medium text-[#B91C1C]">
            <WifiOff className="h-4 w-4 shrink-0" />
            Internet uzildi. Qayta ulanilmoqda...
          </div>
        )}

        {ogohlantirishXabari && (
          <div className="flex items-center justify-between gap-3 rounded-[8px] border border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-[13px] text-[#B45309]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{ogohlantirishXabari}</span>
            </div>
            <button
              type="button"
              onClick={() => setOgohlantirishXabari(null)}
              className="shrink-0 text-[12px] font-medium underline"
            >
              Yopish
            </button>
          </div>
        )}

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
          <div className="flex items-start gap-2.5 rounded-[8px] border border-[#E5E7EB] bg-white px-4 py-3 text-[13px] text-[#4B5563]">
            <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A5F]" />
            <div>
              <span className="font-medium text-[#111827]">Mobil rejim faol:</span>{" "}
              bu brauzerda ekran ulashish cheklangan. Darsni{" "}
              <strong>frontal kamera</strong> va oyna nazorati bilan davom
              ettiring — boshqa ilovaga o&apos;tsangiz o&apos;qituvchiga
              bildiriladi.
            </div>
          </div>
        )}

        {ekranXato && (
          <div className="rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-[13px] text-[#B91C1C]">
            {ekranXato}
          </div>
        )}

        <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-4">
          {/* O'qituvchining asosiy tasviri (ekran yoki kamera) */}
          <Card className="flex min-h-[260px] flex-col overflow-hidden sm:min-h-[360px] lg:col-span-3">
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
                <div className="px-6 py-10 text-center text-white/80">
                  <p className="font-heading text-[15px] font-medium sm:text-[16px]">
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

type KirishBosqichi =
  | "forma"
  | "kutishda"
  | "darsda"
  | "rad_etildi"
  | "chiqarildi"
  | "yopildi";

export function OquvchiXona({ xona }: OquvchiXonaProps) {
  const [ism, setIsm] = useState("");
  const [rozilik, setRozilik] = useState(false);
  const [yuklanmoqda, setYuklanmoqda] = useState(false);
  const [xato, setXato] = useState<string | null>(null);
  const [ekranQollabQuvvatlanadi, setEkranQollabQuvvatlanadi] = useState(true);
  const [bosqich, setBosqich] = useState<KirishBosqichi>("forma");
  const [ishtirokchiId, setIshtirokchiId] = useState<string | null>(null);
  const [ulanish, setUlanish] = useState<{
    token: string;
    url: string;
  } | null>(null);

  const storageKey = `ok_oquvchi_${xona.kod}`;

  useEffect(() => {
    const isMobileUA =
      typeof navigator !== "undefined" &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const bor =
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getDisplayMedia) &&
      !isMobileUA;
    setEkranQollabQuvvatlanadi(bor);
  }, []);

  const liveKitTokenOl = useCallback(
    async (id: string) => {
      try {
        const javob = await fetch("/api/livekit/token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kod: xona.kod,
            rol: "oquvchi",
            ishtirokchiId: id,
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
        setBosqich("darsda");
      } catch {
        setXato("Tarmoq xatosi. Internet aloqasini tekshirib, qayta urinib ko'ring.");
      }
    },
    [xona.kod]
  );

  // Sahifa qayta yuklanganda yoki internet uzilib qaytganda avvalgi qabul qilingan sessiyani tiklash
  useEffect(() => {
    try {
      const saqlangan = sessionStorage.getItem(storageKey);
      if (!saqlangan) return;
      const parsed = JSON.parse(saqlangan) as { id?: string; ism?: string };
      if (!parsed.id || !parsed.ism) return;

      void (async () => {
        const javob = await fetch(
          `/api/xonalar/${encodeURIComponent(xona.kod)}/ishtirokchilar/${encodeURIComponent(parsed.id!)}`,
          { cache: "no-store" }
        );
        if (!javob.ok) {
          sessionStorage.removeItem(storageKey);
          return;
        }
        const data = (await javob.json()) as {
          holat?: IshtirokchiHolat;
          xonaHolat?: XonaHolat;
        };
        if (data.xonaHolat && YOPILGAN_HOLATLAR.includes(data.xonaHolat)) {
          sessionStorage.removeItem(storageKey);
          setBosqich("yopildi");
          return;
        }
        setIsm(parsed.ism!);
        setIshtirokchiId(parsed.id!);
        if (data.holat === "qabul_qilindi") {
          await liveKitTokenOl(parsed.id!);
        } else if (data.holat === "kutishda") {
          setBosqich("kutishda");
        } else {
          sessionStorage.removeItem(storageKey);
        }
      })();
    } catch {
      // sessionStorage mavjud bo'lmasa e'tiborsiz qoldiramiz
    }
  }, [storageKey, xona.kod, liveKitTokenOl]);

  // Kutish ro'yxati holatini har 2 soniyada tekshirish
  useEffect(() => {
    if (bosqich !== "kutishda" || !ishtirokchiId) return;

    let toxtatildi = false;
    const tekshir = async () => {
      try {
        const javob = await fetch(
          `/api/xonalar/${encodeURIComponent(xona.kod)}/ishtirokchilar/${encodeURIComponent(ishtirokchiId)}`,
          { cache: "no-store" }
        );
        if (!javob.ok || toxtatildi) return;
        const data = (await javob.json()) as {
          holat?: IshtirokchiHolat;
          xonaHolat?: XonaHolat;
        };

        if (data.xonaHolat && YOPILGAN_HOLATLAR.includes(data.xonaHolat)) {
          sessionStorage.removeItem(storageKey);
          setBosqich("yopildi");
          return;
        }

        if (data.holat === "qabul_qilindi") {
          await liveKitTokenOl(ishtirokchiId);
        } else if (data.holat === "rad_etildi") {
          sessionStorage.removeItem(storageKey);
          setBosqich("rad_etildi");
        } else if (data.holat === "chiqarildi") {
          sessionStorage.removeItem(storageKey);
          setBosqich("chiqarildi");
        }
      } catch {
        // Vaqtinchalik tarmoq xatosida kutishda davom etamiz
      }
    };

    void tekshir();
    const interval = setInterval(() => void tekshir(), 2000);
    return () => {
      toxtatildi = true;
      clearInterval(interval);
    };
  }, [bosqich, ishtirokchiId, xona.kod, storageKey, liveKitTokenOl]);

  async function xonagaSorovYuborish(e: FormEvent) {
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
      const javob = await fetch(
        `/api/xonalar/${encodeURIComponent(xona.kod)}/ishtirokchilar`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ism: ism.trim(),
            rozilik: true,
            qurilmaTuri: ekranQollabQuvvatlanadi ? "noutbuk" : "telefon",
          }),
        }
      );

      const data = (await javob.json()) as {
        ishtirokchi?: { id: string; ism: string; holat?: IshtirokchiHolat };
        xato?: string;
      };

      if (!javob.ok || !data.ishtirokchi) {
        setXato(data.xato ?? "Xonaga kirishda xato yuz berdi.");
        return;
      }

      setIshtirokchiId(data.ishtirokchi.id);
      try {
        sessionStorage.setItem(
          storageKey,
          JSON.stringify({ id: data.ishtirokchi.id, ism: ism.trim() })
        );
      } catch {
        // Ignore storage errors
      }

      if (data.ishtirokchi.holat === "kutishda") {
        setBosqich("kutishda");
      } else {
        await liveKitTokenOl(data.ishtirokchi.id);
      }
    } catch {
      setXato("Tarmoq xatosi. Internet aloqasini tekshirib, qayta urinib ko'ring.");
    } finally {
      setYuklanmoqda(false);
    }
  }

  async function darsdanChiqish() {
    if (ishtirokchiId) {
      try {
        await fetch(
          `/api/xonalar/${encodeURIComponent(xona.kod)}/ishtirokchilar/${encodeURIComponent(ishtirokchiId)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ holat: "chiqdi" }),
          }
        );
      } catch {
        // Ignore errors on exit
      }
    }
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
    setUlanish(null);
    setIshtirokchiId(null);
    setBosqich("forma");
  }

  if (bosqich === "darsda" && ulanish && ishtirokchiId) {
    return (
      <LiveKitRoom
        token={ulanish.token}
        serverUrl={ulanish.url}
        connect={true}
        connectOptions={{ autoSubscribe: false }}
        video={true}
        audio={true}
        options={{
          adaptiveStream: true,
          dynacast: true,
          videoCaptureDefaults: {
            resolution: VideoPresets.h360.resolution,
          },
          publishDefaults: {
            simulcast: true,
            videoEncoding: {
              maxBitrate: 450_000,
              maxFramerate: 15,
            },
            videoSimulcastLayers: [VideoPresets.h180, VideoPresets.h360],
            screenShareEncoding: {
              maxBitrate: 900_000,
              maxFramerate: 12,
            },
            screenShareSimulcastLayers: [VideoPresets.h360, VideoPresets.h720],
          },
        }}
        onDisconnected={() => {
          // Agar o'qituvchi chiqargan bo'lsa holatni tekshirib yangilaymiz;
          // aks holda qayta ulanishga ruxsat beramiz
          void (async () => {
            try {
              const javob = await fetch(
                `/api/xonalar/${encodeURIComponent(xona.kod)}/ishtirokchilar/${encodeURIComponent(ishtirokchiId)}`,
                { cache: "no-store" }
              );
              if (javob.ok) {
                const data = (await javob.json()) as {
                  holat?: IshtirokchiHolat;
                  xonaHolat?: XonaHolat;
                };
                if (data.xonaHolat && YOPILGAN_HOLATLAR.includes(data.xonaHolat)) {
                  sessionStorage.removeItem(storageKey);
                  setUlanish(null);
                  setBosqich("yopildi");
                  return;
                }
                if (data.holat === "chiqarildi") {
                  sessionStorage.removeItem(storageKey);
                  setUlanish(null);
                  setBosqich("chiqarildi");
                  return;
                }
              }
            } catch {
              // Ignore
            }
          })();
        }}
        onError={(err) => {
          xatoniQaydEt({
            manba: "livekit_ulanish",
            xabar: err.message || "O'quvchi LiveKit ulanish xatosi",
            xonaKod: xona.kod,
            tafsilot: { rol: "oquvchi", ekranQollabQuvvatlanadi },
          });
          setXato(`Aloqa xatosi: ${err.message}`);
        }}
      >
        <OquvchiDarsIchki
          xona={xona}
          ism={ism.trim()}
          ishtirokchiId={ishtirokchiId}
          ekranQollabQuvvatlanadi={ekranQollabQuvvatlanadi}
          onChiqish={() => void darsdanChiqish()}
          onHolatOzgardi={(yangi) => {
            try {
              sessionStorage.removeItem(storageKey);
            } catch {
              // Ignore
            }
            setUlanish(null);
            setBosqich(yangi);
          }}
        />
      </LiveKitRoom>
    );
  }

  if (bosqich === "kutishda") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F9FA] px-4 py-8">
        <Card className="w-full max-w-[440px]">
          <CardContent className="flex flex-col items-center p-6 text-center sm:p-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[8px] bg-[#EFF6FF] text-[#1E3A5F]">
              <Clock className="h-6 w-6" />
            </div>
            <Badge variant="ogohlantirish" className="mb-3">
              Kutish ro&apos;yxatida
            </Badge>
            <h1 className="font-heading text-[20px] font-semibold text-[#111827]">
              O&apos;qituvchi tasdig&apos;i kutilmoqda...
            </h1>
            <p className="mt-2 text-[14px] text-[#4B5563]">
              <strong>{ism.trim()}</strong>, so&apos;rovingiz{" "}
              <strong>{xona.nomi}</strong> xonasiga yuborildi. O&apos;qituvchi
              &ldquo;Qabul qilish&rdquo; tugmasini bosishi bilan dars avtomatik
              ochiladi.
            </p>
            <div className="mt-5 flex items-center gap-2 text-[13px] text-[#4B5563]">
              <Loader2 className="h-4 w-4 animate-spin text-[#1E3A5F]" />
              <span>Sahifani yopmang, holat tekshirilmoqda...</span>
            </div>
            {xato && (
              <div className="mt-4 w-full rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#B91C1C]">
                {xato}
              </div>
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-6"
              onClick={() => void darsdanChiqish()}
            >
              Bekor qilish
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (
    bosqich === "rad_etildi" ||
    bosqich === "chiqarildi" ||
    bosqich === "yopildi"
  ) {
    const sarlavha =
      bosqich === "rad_etildi"
        ? "Kirish so'rovi rad etildi"
        : bosqich === "chiqarildi"
          ? "Siz xonadan chiqarildingiz"
          : "Dars yakunlandi";
    const izoh =
      bosqich === "rad_etildi"
        ? "O'qituvchi hozircha kirish so'rovingizni tasdiqlamadi. Xatolik bo'lsa o'qituvchi bilan bog'laning."
        : bosqich === "chiqarildi"
          ? "O'qituvchi sizni dars xonasidan chiqardi. Qayta kirish uchun o'qituvchi ruxsati kerak."
          : "O'qituvchi bu xonani yopdi. Yopilgan xonaga qayta kirish mumkin emas.";

    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F9FA] px-4 py-8">
        <Card className="w-full max-w-[440px]">
          <CardContent className="flex flex-col items-center p-6 text-center sm:p-8">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[8px] bg-[#FEF2F2] text-[#B91C1C]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="font-heading text-[20px] font-semibold text-[#111827]">
              {sarlavha}
            </h1>
            <p className="mt-2 text-[14px] text-[#4B5563]">{izoh}</p>
            {bosqich !== "yopildi" && (
              <Button
                type="button"
                variant="secondary"
                className="mt-6"
                onClick={() => {
                  setXato(null);
                  setIshtirokchiId(null);
                  setBosqich("forma");
                }}
              >
                Qayta so&apos;rov yuborish
              </Button>
            )}
          </CardContent>
        </Card>
      </main>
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
            Ro&apos;yxatdan o&apos;tish shart emas — ismingizni yozing, rozilik
            bering va darsga kiring.
          </p>
        </CardHeader>

        <CardContent className="p-5 sm:p-6">
          <form onSubmit={xonagaSorovYuborish} className="space-y-5">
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
                {ekranQollabQuvvatlanadi ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A5F]" />
                ) : (
                  <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A5F]" />
                )}
                <div>
                  {ekranQollabQuvvatlanadi ? (
                    <span>
                      Kirishda brauzer <strong>kamera</strong> va{" "}
                      <strong>mikrofon</strong> ruxsatini so&apos;raydi.
                      Qabul qilingach noutbuk ekraningizni ham ulashing.
                    </span>
                  ) : (
                    <span>
                      Telefon brauzerida ekran ulashish cheklangan.{" "}
                      <strong>Frontal kamera</strong> va oyna nazorati orqali
                      darsda xatosiz qatnashishingiz mumkin.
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
