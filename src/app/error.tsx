"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { xatoniQaydEt } from "@/lib/monitoring";

export default function SahifaXatosi({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    xatoniQaydEt({
      manba: "brauzer_xato",
      xabar: error.message || "Sahifada kutilmagan xato yuz berdi",
      tafsilot: { digest: error.digest },
    });
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F9FA] px-4">
      <Card className="w-full max-w-[460px]">
        <CardContent className="space-y-4 p-6">
          <div className="flex items-center gap-2 text-[#B91C1C]">
            <AlertTriangle className="h-5 w-5" />
            <h1 className="font-heading text-[18px] font-semibold text-[#111827]">
              Sahifani yuklashda xato yuz berdi
            </h1>
          </div>
          <div className="rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#B91C1C]">
            Kutilmagan texnik nosozlik aniqlandi. Qayta urinib ko&apos;ring yoki
            bosh sahifaga qayting.
          </div>
          <div className="flex items-center justify-between pt-2">
            <Button asChild variant="secondary">
              <Link href="/">Bosh sahifa</Link>
            </Button>
            <Button onClick={reset}>
              <RefreshCw className="h-4 w-4" />
              Qayta urinib ko&apos;ring
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
