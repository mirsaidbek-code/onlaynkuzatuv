import Link from "next/link";
import { Plus, ShieldCheck } from "lucide-react";
import { ChiqishTugma } from "@/components/chiqish-tugma";
import { Button } from "@/components/ui/button";
import type { OqituvchiRoli } from "@/lib/types";

interface TopNavProps {
  faol?: "xonalar" | "arxiv" | "yangi-xona" | "admin";
  oqituvchiIsm?: string;
  oqituvchiRoli?: OqituvchiRoli;
}

export function TopNav({
  faol = "xonalar",
  oqituvchiIsm,
  oqituvchiRoli,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-[#E5E7EB] bg-white">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-heading text-[16px] font-semibold text-[#111827]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#1E3A5F] text-white">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span>Onlayn Kuzatuv</span>
          </Link>

          <nav className="flex items-center gap-1">
            <Link
              href="/"
              className={`rounded-[6px] px-3 py-1.5 text-[14px] font-medium transition-colors ${
                faol === "xonalar"
                  ? "bg-[#1E3A5F]/10 text-[#1E3A5F]"
                  : "text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]"
              }`}
            >
              Xonalar
            </Link>
            <Link
              href="/arxiv"
              className={`rounded-[6px] px-3 py-1.5 text-[14px] font-medium transition-colors ${
                faol === "arxiv"
                  ? "bg-[#1E3A5F]/10 text-[#1E3A5F]"
                  : "text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]"
              }`}
            >
              Arxiv
            </Link>
            {oqituvchiRoli === "admin" && (
              <Link
                href="/admin"
                className={`rounded-[6px] px-3 py-1.5 text-[14px] font-medium transition-colors ${
                  faol === "admin"
                    ? "bg-[#1E3A5F]/10 text-[#1E3A5F]"
                    : "text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]"
                }`}
              >
                Admin
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {oqituvchiIsm && (
            <span className="hidden text-[13px] font-medium text-[#4B5563] md:inline">
              {oqituvchiIsm}
            </span>
          )}
          <Button asChild size="sm">
            <Link href="/yangi-xona">
              <Plus className="h-4 w-4" />
              Yangi xona
            </Link>
          </Button>
          <ChiqishTugma />
        </div>
      </div>
    </header>
  );
}
