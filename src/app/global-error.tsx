"use client";

import { useEffect } from "react";
import { xatoniQaydEt } from "@/lib/monitoring";

export default function GlobalXato({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    xatoniQaydEt({
      manba: "brauzer_xato",
      xabar: error.message || "Global ilova xatosi",
      tafsilot: { digest: error.digest, global: true },
    });
  }, [error]);

  return (
    <html lang="uz">
      <body className="flex min-h-screen items-center justify-center bg-[#F8F9FA] px-4 font-sans text-[#111827]">
        <div className="w-full max-w-[460px] rounded-[8px] border border-[#E5E7EB] bg-white p-6">
          <h1 className="text-[18px] font-semibold text-[#111827]">
            Tizimda kutilmagan xato yuz berdi
          </h1>
          <p className="mt-3 rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#B91C1C]">
            Iltimos, sahifani yangilang. Muammo davom etsa, tizim administratoriga
            murojaat qiling.
          </p>
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={reset}
              className="rounded-[6px] bg-[#1E3A5F] px-4 py-2 text-[14px] font-medium text-white hover:bg-[#162C49]"
            >
              Qayta urinib ko&apos;ring
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
