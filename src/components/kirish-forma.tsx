"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface KirishFormaProps {
  keyingiManzil: string;
  sinovRejimi: boolean;
}

export function KirishForma({ keyingiManzil, sinovRejimi }: KirishFormaProps) {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [parol, setParol] = useState("");
  const [yuklanmoqda, setYuklanmoqda] = useState(false);
  const [xato, setXato] = useState<string | null>(null);

  async function yuborish(e: FormEvent) {
    e.preventDefault();
    setXato(null);

    if (!login.trim() || !parol) {
      setXato("Email/telefon va parolni kiriting.");
      return;
    }

    setYuklanmoqda(true);
    try {
      const javob = await fetch("/api/auth/kirish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login: login.trim(), parol }),
      });

      const data = (await javob.json()) as { xato?: string };
      if (!javob.ok) {
        setXato(data.xato ?? "Tizimga kirib bo'lmadi.");
        return;
      }

      router.push(keyingiManzil);
      router.refresh();
    } catch {
      setXato(
        "Tarmoq xatosi. Internet aloqasini tekshirib, qayta urinib ko'ring."
      );
    } finally {
      setYuklanmoqda(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F9FA] px-4 py-8">
      <div className="w-full max-w-[420px] space-y-4">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-[8px] bg-[#1E3A5F] text-white">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h1 className="mt-3 font-heading text-[24px] font-semibold text-[#111827]">
            Onlayn Kuzatuv
          </h1>
          <p className="mt-1 text-[14px] text-[#4B5563]">
            O&apos;qituvchi paneliga kirish
          </p>
        </div>

        <Card>
          <CardHeader className="border-b border-[#E5E7EB]">
            <CardTitle className="text-[18px] font-semibold">
              Tizimga kirish
            </CardTitle>
            <p className="text-[13px] text-[#4B5563]">
              Administrator bergan email yoki telefon raqamingiz bilan kiring.
            </p>
          </CardHeader>

          <CardContent className="p-6">
            <form onSubmit={yuborish} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="login-input"
                  className="block text-[14px] font-medium text-[#111827]"
                >
                  Email yoki telefon
                </label>
                <Input
                  id="login-input"
                  type="text"
                  autoComplete="username"
                  placeholder="oqituvchi@markaz.uz yoki +998901234567"
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  hasError={Boolean(xato)}
                  disabled={yuklanmoqda}
                  autoFocus
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="parol-input"
                  className="block text-[14px] font-medium text-[#111827]"
                >
                  Parol
                </label>
                <Input
                  id="parol-input"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Parolingizni kiriting"
                  value={parol}
                  onChange={(e) => setParol(e.target.value)}
                  hasError={Boolean(xato)}
                  disabled={yuklanmoqda}
                />
              </div>

              {xato && (
                <div className="flex items-start gap-2 rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#B91C1C]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{xato}</span>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={yuklanmoqda}>
                {yuklanmoqda ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                Kirish
              </Button>
            </form>

            <div className="mt-5 border-t border-[#E5E7EB] pt-4 text-center text-[12px] text-[#4B5563]">
              Ochiq ro&apos;yxatdan o&apos;tish yopiq. O&apos;qituvchi
              akkauntini faqat tizim administratori qo&apos;shadi.
            </div>
          </CardContent>
        </Card>

        {sinovRejimi && (
          <div className="rounded-[8px] border border-[#E5E7EB] bg-white px-4 py-3 text-[12px] text-[#4B5563]">
            <div className="font-medium text-[#111827]">
              Lokal sinov rejimi (Supabase ulanmagan)
            </div>
            <div className="mt-1 space-y-0.5">
              <div>
                Texnik admin:{" "}
                <code className="text-[#111827]">
                  admin@onlaynkuzatuv.uz
                </code>{" "}
                / <code className="text-[#111827]">admin1234</code>
              </div>
              <div>
                1-o&apos;qituvchi:{" "}
                <code className="text-[#111827]">
                  oqituvchi@onlaynkuzatuv.uz
                </code>{" "}
                / <code className="text-[#111827]">demo1234</code>
              </div>
              <div>
                2-o&apos;qituvchi:{" "}
                <code className="text-[#111827]">
                  oqituvchi2@onlaynkuzatuv.uz
                </code>{" "}
                / <code className="text-[#111827]">demo1234</code>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
