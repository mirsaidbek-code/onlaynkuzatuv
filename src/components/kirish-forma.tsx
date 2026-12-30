"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Lock, ShieldCheck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface KirishFormaProps {
  keyingiManzil: string;
  sinovRejimi: boolean;
}

type Rejim = "kirish" | "royxat";

export function KirishForma({ keyingiManzil, sinovRejimi }: KirishFormaProps) {
  const router = useRouter();
  const [rejim, setRejim] = useState<Rejim>("kirish");
  const [ism, setIsm] = useState("");
  const [login, setLogin] = useState("");
  const [parol, setParol] = useState("");
  const [yuklanmoqda, setYuklanmoqda] = useState(false);
  const [xato, setXato] = useState<string | null>(null);

  function rejimOzgartir(yangi: Rejim) {
    setRejim(yangi);
    setXato(null);
  }

  async function yuborish(e: FormEvent) {
    e.preventDefault();
    setXato(null);

    if (rejim === "royxat") {
      if (ism.trim().length < 2) {
        setXato("Ism-familiyangizni kiriting (kamida 2 ta belgi).");
        return;
      }
      if (!login.trim().includes("@")) {
        setXato("To'g'ri email manzilini kiriting.");
        return;
      }
      if (parol.length < 6) {
        setXato("Parol kamida 6 ta belgidan iborat bo'lishi kerak.");
        return;
      }
    } else {
      if (!login.trim() || !parol) {
        setXato("Email/telefon va parolni kiriting.");
        return;
      }
    }

    setYuklanmoqda(true);
    try {
      const endpoint =
        rejim === "royxat" ? "/api/auth/royxatdan-otish" : "/api/auth/kirish";
      const payload =
        rejim === "royxat"
          ? { ism: ism.trim(), email: login.trim(), parol }
          : { login: login.trim(), parol };

      const javob = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await javob.json()) as { xato?: string };
      if (!javob.ok) {
        setXato(
          data.xato ??
            (rejim === "royxat"
              ? "Ro'yxatdan o'tib bo'lmadi."
              : "Tizimga kirib bo'lmadi.")
        );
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
            Dars va imtihon xonalarini boshqarish
          </p>
        </div>

        <Card>
          <CardHeader className="space-y-3 border-b border-[#E5E7EB]">
            <div className="grid grid-cols-2 gap-1 rounded-[6px] border border-[#E5E7EB] bg-[#F8F9FA] p-1">
              <button
                type="button"
                onClick={() => rejimOzgartir("kirish")}
                disabled={yuklanmoqda}
                className={`rounded-[4px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  rejim === "kirish"
                    ? "bg-[#1E3A5F] text-white"
                    : "text-[#4B5563] hover:text-[#111827]"
                }`}
              >
                Kirish
              </button>
              <button
                type="button"
                onClick={() => rejimOzgartir("royxat")}
                disabled={yuklanmoqda}
                className={`rounded-[4px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  rejim === "royxat"
                    ? "bg-[#1E3A5F] text-white"
                    : "text-[#4B5563] hover:text-[#111827]"
                }`}
              >
                Ro&apos;yxatdan o&apos;tish
              </button>
            </div>
            <div>
              <CardTitle className="text-[18px] font-semibold">
                {rejim === "royxat" ? "Yangi akkaunt yaratish" : "Tizimga kirish"}
              </CardTitle>
              <p className="mt-0.5 text-[13px] text-[#4B5563]">
                {rejim === "royxat"
                  ? "Email va parol bilan ro'yxatdan o'ting — darhol xona ocha olasiz."
                  : "O'z email manzilingiz va parolingiz bilan kiring."}
              </p>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            <form onSubmit={yuborish} className="space-y-4">
              {rejim === "royxat" && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="ism-input"
                    className="block text-[14px] font-medium text-[#111827]"
                  >
                    Ism-familiya
                  </label>
                  <Input
                    id="ism-input"
                    type="text"
                    autoComplete="name"
                    placeholder="Masalan: Azizbek Karimov"
                    value={ism}
                    onChange={(e) => setIsm(e.target.value)}
                    hasError={Boolean(xato && ism.trim().length < 2)}
                    disabled={yuklanmoqda}
                    autoFocus
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="login-input"
                  className="block text-[14px] font-medium text-[#111827]"
                >
                  {rejim === "royxat" ? "Email" : "Email yoki telefon"}
                </label>
                <Input
                  id="login-input"
                  type={rejim === "royxat" ? "email" : "text"}
                  autoComplete={rejim === "royxat" ? "email" : "username"}
                  placeholder={
                    rejim === "royxat"
                      ? "sizning@email.com"
                      : "sizning@email.com yoki +998901234567"
                  }
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  hasError={Boolean(xato)}
                  disabled={yuklanmoqda}
                  autoFocus={rejim === "kirish"}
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
                  autoComplete={
                    rejim === "royxat" ? "new-password" : "current-password"
                  }
                  placeholder={
                    rejim === "royxat"
                      ? "Kamida 6 ta belgi"
                      : "Parolingizni kiriting"
                  }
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
                ) : rejim === "royxat" ? (
                  <UserPlus className="h-4 w-4" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                {rejim === "royxat" ? "Ro'yxatdan o'tish" : "Kirish"}
              </Button>
            </form>

            <div className="mt-5 border-t border-[#E5E7EB] pt-4 text-center text-[12px] text-[#4B5563]">
              Xona havolasini olgan o&apos;quvchilarga ro&apos;yxatdan o&apos;tish
              shart emas — ular faqat ismi bilan kiradi.
            </div>
          </CardContent>
        </Card>

        {sinovRejimi && (
          <div className="rounded-[8px] border border-[#E5E7EB] bg-white px-4 py-3 text-[12px] text-[#4B5563]">
            <div className="font-medium text-[#111827]">
              Sinov rejimi (Supabase hali ulanmagan)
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
                O&apos;qituvchi:{" "}
                <code className="text-[#111827]">
                  oqituvchi@onlaynkuzatuv.uz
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
