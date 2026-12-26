"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, Loader2, MonitorPlay } from "lucide-react";
import { TopNav } from "@/components/top-nav";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Xona, XonaTuri } from "@/lib/types";

export default function YangiXonaSahifa() {
  const [nomi, setNomi] = useState("");
  const [turi, setTuri] = useState<XonaTuri>("dars");
  const [yuklanmoqda, setYuklanmoqda] = useState(false);
  const [xato, setXato] = useState<string | null>(null);
  const [yaratilgan, setYaratilgan] = useState<Xona | null>(null);
  const [nusxalandi, setNusxalandi] = useState(false);

  async function yuborish(e: FormEvent) {
    e.preventDefault();
    setXato(null);

    if (nomi.trim().length < 2) {
      setXato("Xona nomini kiriting (kamida 2 ta belgi).");
      return;
    }

    setYuklanmoqda(true);
    try {
      const javob = await fetch("/api/xonalar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomi: nomi.trim(), turi }),
      });

      const malumot = (await javob.json()) as { xona?: Xona; xato?: string };
      if (!javob.ok || !malumot.xona) {
        setXato(malumot.xato ?? "Xona yaratib bo'lmadi. Qayta urinib ko'ring.");
        return;
      }
      setYaratilgan(malumot.xona);
    } catch {
      setXato("Tarmoq xatosi. Internet aloqasini tekshirib, qayta urinib ko'ring.");
    } finally {
      setYuklanmoqda(false);
    }
  }

  async function havolaniNusxala() {
    if (!yaratilgan) return;
    const manzil = `${window.location.origin}/xona/${yaratilgan.kod}`;
    try {
      await navigator.clipboard.writeText(manzil);
      setNusxalandi(true);
      setTimeout(() => setNusxalandi(false), 2000);
    } catch {
      // Fallback: input already displays full URL
    }
  }

  const toliqHavola =
    yaratilgan && typeof window !== "undefined"
      ? `${window.location.origin}/xona/${yaratilgan.kod}`
      : yaratilgan
        ? `/xona/${yaratilgan.kod}`
        : "";

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <TopNav faol="yangi-xona" />

      <main className="mx-auto max-w-[600px] px-4 py-8 sm:px-6">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#4B5563] hover:text-[#111827]"
          >
            <ArrowLeft className="h-4 w-4" />
            Xonalar ro&apos;yxatiga qaytish
          </Link>
          <h1 className="mt-3 font-heading text-[24px] font-semibold text-[#111827]">
            Yangi xona yaratish
          </h1>
          <p className="mt-1 text-[14px] text-[#4B5563]">
            Dars yoki imtihon uchun xona oching va o&apos;quvchilarga noyob
            havola yuboring.
          </p>
        </div>

        {!yaratilgan ? (
          <Card>
            <CardContent className="p-6">
              <form onSubmit={yuborish} className="space-y-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="xona-nomi"
                    className="block text-[14px] font-medium text-[#111827]"
                  >
                    Xona nomi
                  </label>
                  <Input
                    id="xona-nomi"
                    placeholder="Masalan: Matematika — 10-sinf imtihoni"
                    value={nomi}
                    onChange={(e) => setNomi(e.target.value)}
                    hasError={Boolean(xato)}
                    disabled={yuklanmoqda}
                    autoFocus
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="block text-[14px] font-medium text-[#111827]">
                    Xona turi
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        {
                          qiymat: "dars",
                          sarlavha: "Dars",
                          izoh: "Guruhli onlayn dars va nazorat",
                        },
                        {
                          qiymat: "imtihon",
                          sarlavha: "Imtihon",
                          izoh: "Nazorat ishi yoki test sessiyasi",
                        },
                      ] as const
                    ).map((variant) => {
                      const tanlangan = turi === variant.qiymat;
                      return (
                        <button
                          key={variant.qiymat}
                          type="button"
                          onClick={() => setTuri(variant.qiymat)}
                          className={`cursor-pointer rounded-[8px] border p-3.5 text-left transition-colors ${
                            tanlangan
                              ? "border-[#1E3A5F] bg-[#1E3A5F]/5"
                              : "border-[#E5E7EB] bg-white hover:bg-[#F8F9FA]"
                          }`}
                        >
                          <div className="font-heading text-[15px] font-medium text-[#111827]">
                            {variant.sarlavha}
                          </div>
                          <div className="mt-0.5 text-[12px] text-[#4B5563]">
                            {variant.izoh}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {xato && (
                  <div className="rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#B91C1C]">
                    {xato}
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] pt-4">
                  <Button asChild variant="secondary" type="button">
                    <Link href="/">Bekor qilish</Link>
                  </Button>
                  <Button type="submit" disabled={yuklanmoqda}>
                    {yuklanmoqda && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    Xona ochish
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="border-b border-[#E5E7EB]">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-[18px] font-semibold">
                  Xona tayyor
                </CardTitle>
                <Badge variant="muvaffaqiyat">Yaratildi</Badge>
              </div>
              <p className="text-[14px] text-[#4B5563]">{yaratilgan.nomi}</p>
            </CardHeader>
            <CardContent className="space-y-5 p-6">
              <div className="rounded-[6px] border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2.5 text-[13px] text-[#15803D]">
                Quyidagi havolani o&apos;quvchilarga yuboring. Ular ro&apos;yxatdan
                o&apos;tmasdan ismi bilan xonaga kiradi.
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium text-[#4B5563]">
                  O&apos;quvchilar uchun kirish havolasi
                </label>
                <div className="flex gap-2">
                  <Input
                    readOnly
                    value={toliqHavola}
                    className="font-mono text-[13px]"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={havolaniNusxala}
                  >
                    {nusxalandi ? (
                      <>
                        <Check className="h-4 w-4 text-[#15803D]" />
                        Nusxalandi
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Nusxalash
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] pt-4">
                <Button asChild variant="secondary">
                  <Link href="/">Xonalar ro&apos;yxati</Link>
                </Button>
                <Button asChild>
                  <Link href={`/panel/${yaratilgan.kod}`}>
                    <MonitorPlay className="h-4 w-4" />
                    Kuzatuv panelini ochish
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
