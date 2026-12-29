"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Film,
  HardDrive,
  Loader2,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { XonaTuri, YozuvXonaBilan } from "@/lib/types";
import { vaqtFormatla } from "@/lib/utils";

interface ArxivRoyxatProps {
  boshlangichYozuvlar: YozuvXonaBilan[];
  manba: "supabase" | "sinov";
  saqlandiBanner?: boolean;
}

function davomiylikFormatla(soniya: number): string {
  const jami = Math.max(0, Math.round(soniya));
  const soat = Math.floor(jami / 3600);
  const daqiqa = Math.floor((jami % 3600) / 60);
  const qoldiq = jami % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return soat > 0
    ? `${pad(soat)}:${pad(daqiqa)}:${pad(qoldiq)}`
    : `${pad(daqiqa)}:${pad(qoldiq)}`;
}

function hajmFormatla(bayt: number): string {
  if (!bayt || bayt <= 0) return "0 MB";
  const mb = bayt / (1024 * 1024);
  if (mb < 1) {
    return `${Math.max(1, Math.round(bayt / 1024))} KB`;
  }
  return `${mb.toFixed(1)} MB`;
}

function qolganKunlar(
  muddatIso: string,
  hozirMs: number | null
): { matn: string; tugagan: boolean } {
  if (hozirMs === null) {
    return { matn: "Saqlanmoqda", tugagan: false };
  }
  const farqMs = new Date(muddatIso).getTime() - hozirMs;
  const kun = Math.ceil(farqMs / (1000 * 60 * 60 * 24));
  if (kun <= 0) {
    return { matn: "Muddati tugagan", tugagan: true };
  }
  return { matn: `${kun} kun saqlanadi`, tugagan: false };
}

export function ArxivRoyxat({
  boshlangichYozuvlar,
  manba,
  saqlandiBanner = false,
}: ArxivRoyxatProps) {
  const [yozuvlar, setYozuvlar] = useState<YozuvXonaBilan[]>(boshlangichYozuvlar);
  const [qidiruv, setQidiruv] = useState("");
  const [sanaDan, setSanaDan] = useState("");
  const [sanaGacha, setSanaGacha] = useState("");
  const [turi, setTuri] = useState<XonaTuri | "barchasi">("barchasi");

  const [yuklanmoqda, setYuklanmoqda] = useState(false);
  const [xato, setXato] = useState<string | null>(null);
  const [yuklabOlinayotganId, setYuklabOlinayotganId] = useState<string | null>(
    null
  );
  const [yuklabOlishXatosi, setYuklabOlishXatosi] = useState<string | null>(
    null
  );
  const [bannerOchiq, setBannerOchiq] = useState(saqlandiBanner);
  const [hozirMs, setHozirMs] = useState<number | null>(null);

  useEffect(() => {
    setHozirMs(Date.now());
  }, []);

  const filtrFaol = Boolean(
    qidiruv.trim() || sanaDan || sanaGacha || turi !== "barchasi"
  );

  const yozuvlarniYuklash = useCallback(async () => {
    setYuklanmoqda(true);
    setXato(null);
    try {
      const params = new URLSearchParams();
      if (qidiruv.trim()) params.set("qidiruv", qidiruv.trim());
      if (sanaDan) params.set("sanaDan", sanaDan);
      if (sanaGacha) params.set("sanaGacha", sanaGacha);
      if (turi !== "barchasi") params.set("turi", turi);

      const queryStr = params.toString();
      const javob = await fetch(`/api/yozuvlar${queryStr ? `?${queryStr}` : ""}`);
      const data = (await javob.json()) as {
        yozuvlar?: YozuvXonaBilan[];
        xato?: string;
      };
      if (!javob.ok || !data.yozuvlar) {
        throw new Error(data.xato ?? "Arxivni yuklab bo'lmadi.");
      }
      setYozuvlar(data.yozuvlar);
    } catch (err) {
      setXato(
        err instanceof Error
          ? err.message
          : "Tarmoq xatosi. Qayta urinib ko'ring."
      );
    } finally {
      setYuklanmoqda(false);
    }
  }, [qidiruv, sanaDan, sanaGacha, turi]);

  // Qidiruv va filtrlar o'zgarganda serverdan yangilash
  useEffect(() => {
    const taymer = setTimeout(() => {
      void yozuvlarniYuklash();
    }, 250);
    return () => clearTimeout(taymer);
  }, [yozuvlarniYuklash]);

  function filtrlarniTozala() {
    setQidiruv("");
    setSanaDan("");
    setSanaGacha("");
    setTuri("barchasi");
  }

  async function videoniYuklabOl(yozuv: YozuvXonaBilan) {
    setYuklabOlinayotganId(yozuv.id);
    setYuklabOlishXatosi(null);
    try {
      const javob = await fetch(
        `/api/yozuvlar/${encodeURIComponent(yozuv.id)}/download`
      );
      const data = (await javob.json()) as {
        downloadUrl?: string;
        faylNomi?: string;
        xato?: string;
      };
      if (!javob.ok || !data.downloadUrl) {
        throw new Error(data.xato ?? "Videoni yuklab olish havolasi olinmadi.");
      }

      const havola = document.createElement("a");
      havola.href = data.downloadUrl;
      havola.download = data.faylNomi ?? yozuv.fayl_nomi;
      havola.rel = "noopener noreferrer";
      document.body.appendChild(havola);
      havola.click();
      havola.remove();
    } catch (err) {
      setYuklabOlishXatosi(
        err instanceof Error
          ? err.message
          : "Videoni yuklab olishda xato yuz berdi."
      );
    } finally {
      setYuklabOlinayotganId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Sarlavha */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-[24px] font-semibold text-[#111827]">
            Darslar va yozuvlar arxivi
          </h1>
          <p className="mt-1 text-[14px] text-[#4B5563]">
            Yakunlangan dars va imtihon videolari 30 kungacha saqlanadi. Sana
            yoki xona nomi bo&apos;yicha topib yuklab oling.
          </p>
        </div>

        <Button asChild variant="secondary">
          <Link href="/">Xonalarga qaytish</Link>
        </Button>
      </div>

      {/* Dars yakuni tasdiq banneri */}
      {bannerOchiq && (
        <div className="flex items-center justify-between gap-3 rounded-[8px] border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-[14px] text-[#15803D]">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Dars yakunlandi va video yozuv arxivga saqlandi.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setBannerOchiq(false)}
            className="cursor-pointer rounded-[6px] p-1 text-[#15803D] hover:bg-[#DCFCE7]"
            aria-label="Yopish"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Sinov rejimi eslatmasi */}
      {manba === "sinov" && (
        <div className="rounded-[8px] border border-[#E5E7EB] bg-white px-4 py-3 text-[13px] text-[#4B5563]">
          <span className="font-medium text-[#111827]">Sinov rejimi:</span>{" "}
          Supabase ulanmagan — sinov yozuvlari ko&apos;rsatilmoqda. Haqiqiy baza
          va R2 uchun{" "}
          <code className="rounded bg-[#F3F4F6] px-1.5 py-0.5 text-[12px]">
            .env.local
          </code>{" "}
          kalitlarini kiriting.
        </div>
      )}

      {/* Qidiruv va filtr paneli */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B5563]" />
              <Input
                value={qidiruv}
                onChange={(e) => setQidiruv(e.target.value)}
                placeholder="Xona nomi yoki kodi bo'yicha qidirish..."
                className="pl-9"
              />
            </div>

            <div className="md:col-span-2">
              <Input
                type="date"
                value={sanaDan}
                onChange={(e) => setSanaDan(e.target.value)}
                title="Boshlanish sanasi"
                aria-label="Boshlanish sanasi"
              />
            </div>

            <div className="md:col-span-2">
              <Input
                type="date"
                value={sanaGacha}
                onChange={(e) => setSanaGacha(e.target.value)}
                title="Tugash sanasi"
                aria-label="Tugash sanasi"
              />
            </div>

            <div className="flex items-center gap-1.5 md:col-span-3">
              {(["barchasi", "dars", "imtihon"] as const).map((variant) => (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setTuri(variant)}
                  className={`h-10 flex-1 cursor-pointer rounded-[6px] border px-2.5 text-[13px] font-medium transition-colors ${
                    turi === variant
                      ? "border-[#1E3A5F] bg-[#1E3A5F] text-white"
                      : "border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]"
                  }`}
                >
                  {variant === "barchasi"
                    ? "Barchasi"
                    : variant === "dars"
                      ? "Dars"
                      : "Imtihon"}
                </button>
              ))}
            </div>
          </div>

          {filtrFaol && (
            <div className="mt-3 flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-[13px] text-[#4B5563]">
              <span className="tabular-nums">
                Topildi: <strong className="text-[#111827]">{yozuvlar.length}</strong>{" "}
                ta yozuv
              </span>
              <button
                type="button"
                onClick={filtrlarniTozala}
                className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#1E3A5F] hover:underline"
              >
                <X className="h-3.5 w-3.5" />
                Filtrlarni tozalash
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Yuklab olish xatosi */}
      {yuklabOlishXatosi && (
        <div className="flex items-center justify-between gap-3 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#B91C1C]">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{yuklabOlishXatosi}</span>
          </div>
          <button
            type="button"
            onClick={() => setYuklabOlishXatosi(null)}
            className="cursor-pointer rounded-[6px] p-1 text-[#B91C1C] hover:bg-[#FEE2E2]"
            aria-label="Yopish"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Ro'yxat holatlari: xato / yuklanmoqda / bo'sh / ma'lumot */}
      {xato ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <div className="rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-[14px] text-[#B91C1C]">
              {xato}
            </div>
            <Button variant="secondary" onClick={() => void yozuvlarniYuklash()}>
              <RefreshCw className="h-4 w-4" />
              Qayta urinib ko&apos;ring
            </Button>
          </CardContent>
        </Card>
      ) : yuklanmoqda ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-[88px] animate-pulse rounded-[8px] border border-[#E5E7EB] bg-white p-4"
            >
              <div className="h-4 w-1/3 rounded bg-[#E5E7EB]" />
              <div className="mt-3 h-3 w-1/2 rounded bg-[#E5E7EB]" />
            </div>
          ))}
        </div>
      ) : yozuvlar.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[8px] bg-[#F3F4F6] text-[#4B5563]">
              <Film className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-[18px] font-semibold text-[#111827]">
              {filtrFaol
                ? "Filtr bo'yicha yozuv topilmadi"
                : "Hali saqlangan yozuvlar yo'q"}
            </h2>
            <p className="mt-1 max-w-md text-[14px] text-[#4B5563]">
              {filtrFaol
                ? "Qidiruv so'zini yoki sana oralig'ini o'zgartirib ko'ring."
                : "Dars paytida kuzatuv panelida \"Yozuvni boshlash\" tugmasini bossangiz, yozilgan video shu yerda paydo bo'ladi."}
            </p>
            <div className="mt-5">
              {filtrFaol ? (
                <Button variant="secondary" onClick={filtrlarniTozala}>
                  Filtrlarni tozalash
                </Button>
              ) : (
                <Button asChild>
                  <Link href="/">Xonalarga qaytish</Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-[8px] border border-[#E5E7EB] bg-white">
          <ul className="divide-y divide-[#E5E7EB]">
            {yozuvlar.map((yozuv) => {
              const muddat = qolganKunlar(yozuv.muddati_tugash_vaqti, hozirMs);
              const yuklabOlinmoqda = yuklabOlinayotganId === yozuv.id;
              return (
                <li
                  key={yozuv.id}
                  className="flex flex-col gap-4 p-4 transition-colors hover:bg-[#F8F9FA] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate font-heading text-[15px] font-semibold text-[#111827]">
                        {yozuv.xona_nomi}
                      </h2>
                      <Badge variant="asosiy">
                        {yozuv.xona_turi === "imtihon" ? "Imtihon" : "Dars"}
                      </Badge>
                      <Badge
                        variant={muddat.tugagan ? "xato" : "muvaffaqiyat"}
                      >
                        {muddat.matn}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#4B5563]">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="h-3.5 w-3.5" />
                        {vaqtFormatla(yozuv.yaratilgan_vaqt)}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3.5 w-3.5" />
                        {davomiylikFormatla(yozuv.davomiylik_soniya)}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <HardDrive className="h-3.5 w-3.5" />
                        {hajmFormatla(yozuv.hajm_bayt)}
                      </span>
                      <span className="font-mono text-[12px] text-[#6B7280]">
                        {yozuv.fayl_nomi}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      variant="default"
                      size="sm"
                      disabled={muddat.tugagan || yuklabOlinmoqda}
                      onClick={() => void videoniYuklabOl(yozuv)}
                    >
                      {yuklabOlinmoqda ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Tayyorlanmoqda...
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4" />
                          Videoni yuklab olish
                        </>
                      )}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
