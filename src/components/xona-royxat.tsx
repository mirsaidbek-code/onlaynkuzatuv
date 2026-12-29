"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  ExternalLink,
  MonitorPlay,
  Plus,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Xona, XonaHolat } from "@/lib/types";
import { vaqtFormatla } from "@/lib/utils";

interface XonaRoyxatProps {
  xonalar: Xona[];
  manba: "supabase" | "sinov";
}

function holatKorinishi(holat: XonaHolat): {
  matn: string;
  variant: "muvaffaqiyat" | "ogohlantirish" | "neytral" | "asosiy";
} {
  switch (holat) {
    case "faol":
      return { matn: "Faol", variant: "muvaffaqiyat" };
    case "yaratildi":
      return { matn: "Yaratildi", variant: "asosiy" };
    case "kutilmoqda":
      return { matn: "Kutilmoqda", variant: "ogohlantirish" };
    case "yakunlandi":
      return { matn: "Yakunlandi", variant: "neytral" };
    case "yozuv_tayyor":
      return { matn: "Yozuv tayyor", variant: "muvaffaqiyat" };
    case "muddati_otdi":
      return { matn: "Muddati o'tdi", variant: "neytral" };
    default:
      return { matn: holat, variant: "neytral" };
  }
}

export function XonaRoyxat({ xonalar, manba }: XonaRoyxatProps) {
  const [nusxalanganKod, setNusxalanganKod] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  async function havolaniNusxala(kod: string) {
    const manzil = `${window.location.origin}/xona/${kod}`;
    try {
      await navigator.clipboard.writeText(manzil);
      setNusxalanganKod(kod);
      setToast("O'quvchi havolasi nusxalandi");
      setTimeout(() => {
        setNusxalanganKod((joriy) => (joriy === kod ? null : joriy));
        setToast(null);
      }, 2200);
    } catch {
      setToast(`Havola: ${manzil}`);
      setTimeout(() => setToast(null), 3000);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-[24px] font-semibold tracking-tight text-[#111827]">
            Xonalar ro&apos;yxati
          </h1>
          <p className="mt-1 text-[14px] text-[#4B5563]">
            Dars va imtihon xonalarini boshqaring, o&apos;quvchilarga havola
            yuboring.
          </p>
        </div>

        <Button asChild>
          <Link href="/yangi-xona">
            <Plus className="h-4 w-4" />
            Yangi xona
          </Link>
        </Button>
      </div>

      {manba === "sinov" && (
        <div className="rounded-[8px] border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-[13px] text-[#B45309]">
          Sinov ma&apos;lumotlari ko&apos;rsatilmoqda. Doimiy baza uchun{" "}
          <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[12px]">
            .env.local
          </code>{" "}
          fayliga Supabase kalitlarini kiriting va{" "}
          <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[12px]">
            supabase/migrations/001_xonalar.sql
          </code>{" "}
          skriptini ishga tushiring.
        </div>
      )}

      {xonalar.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[8px] bg-[#F3F4F6] text-[#4B5563]">
              <Video className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-[18px] font-semibold text-[#111827]">
              Hali xona ochilmagan
            </h2>
            <p className="mt-1 max-w-sm text-[14px] text-[#4B5563]">
              Yangi dars yoki imtihon xonasini oching va o&apos;quvchilarga
              kirish havolasini yuboring.
            </p>
            <Button asChild className="mt-5">
              <Link href="/yangi-xona">
                <Plus className="h-4 w-4" />
                Birinchi xonani ochish
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {xonalar.map((xona) => {
            const holat = holatKorinishi(xona.holat);
            const nusxalandi = nusxalanganKod === xona.kod;

            return (
              <Card
                key={xona.id}
                className="transition-colors hover:border-[#CBD5E1]"
              >
                <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <h2 className="font-heading text-[16px] font-semibold text-[#111827]">
                          {xona.nomi}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#4B5563]">
                          <Badge variant="asosiy">
                            {xona.turi === "imtihon" ? "Imtihon" : "Dars"}
                          </Badge>
                          <Badge variant={holat.variant}>{holat.matn}</Badge>
                          <span className="tabular-nums text-[#4B5563]">
                            {vaqtFormatla(xona.yaratilgan_vaqt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-[6px] border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-[13px]">
                      <span className="truncate font-mono text-[#4B5563]">
                        /xona/{xona.kod}
                      </span>
                      <Link
                        href={`/xona/${xona.kod}`}
                        className="ml-2 inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-[#1E3A5F] hover:underline"
                      >
                        O&apos;quvchi oynasi
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#E5E7EB] pt-4">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => havolaniNusxala(xona.kod)}
                    >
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

                    {xona.holat === "yakunlandi" ||
                    xona.holat === "yozuv_tayyor" ||
                    xona.holat === "muddati_otdi" ? (
                      <Button asChild variant="secondary" size="sm" className="ml-auto">
                        <Link href="/arxiv">Arxivda ko&apos;rish</Link>
                      </Button>
                    ) : (
                      <Button asChild size="sm" className="ml-auto">
                        <Link href={`/panel/${xona.kod}`}>
                          <MonitorPlay className="h-4 w-4" />
                          Panelga kirish
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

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
