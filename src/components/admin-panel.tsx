"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Ban,
  CalendarDays,
  CheckCircle2,
  Copy,
  Film,
  KeyRound,
  Loader2,
  RefreshCw,
  Search,
  Shield,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { AdminStatistika, Oqituvchi } from "@/lib/types";

interface AdminPanelProps {
  joriyAdminId: string;
  boshlangichOqituvchilar: Oqituvchi[];
  boshlangichStatistika: AdminStatistika;
}

type HolatFiltr = "barchasi" | "faol" | "bloklangan";

function formatHajm(bayt: number): string {
  if (!bayt || bayt <= 0) return "0 MB";
  const mb = bayt / (1024 * 1024);
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2)} GB`;
  }
  return `${mb.toFixed(1)} MB`;
}

function formatSana(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const yil = d.getFullYear();
  const oy = String(d.getMonth() + 1).padStart(2, "0");
  const kun = String(d.getDate()).padStart(2, "0");
  return `${kun}.${oy}.${yil}`;
}

function tasodifiyParolYarat(): string {
  const belgilar = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let natija = "";
  for (let i = 0; i < 10; i++) {
    natija += belgilar.charAt(Math.floor(Math.random() * belgilar.length));
  }
  return natija;
}

export function AdminPanel({
  joriyAdminId,
  boshlangichOqituvchilar,
  boshlangichStatistika,
}: AdminPanelProps) {
  const [oqituvchilar, setOqituvchilar] = useState<Oqituvchi[]>(
    boshlangichOqituvchilar
  );
  const [statistika, setStatistika] = useState<AdminStatistika>(
    boshlangichStatistika
  );

  // Yangi o'qituvchi formasi holati
  const [ism, setIsm] = useState("");
  const [email, setEmail] = useState("");
  const [telefon, setTelefon] = useState("");
  const [parol, setParol] = useState("");
  const [qoshilmoqda, setQoshilmoqda] = useState(false);
  const [formaXato, setFormaXato] = useState<string | null>(null);
  const [yaratildiXabar, setYaratildiXabar] = useState<{
    ism: string;
    login: string;
    parol: string;
  } | null>(null);
  const [nusxalandi, setNusxalandi] = useState(false);

  // Ro'yxat filtrlari
  const [qidiruv, setQidiruv] = useState("");
  const [holatFiltr, setHolatFiltr] = useState<HolatFiltr>("barchasi");
  const [yangilanmoqda, setYangilanmoqda] = useState(false);

  // Qator amallari (bloklash / parol tiklash)
  const [amaldaId, setAmaldaId] = useState<string | null>(null);
  const [parolOchiqId, setParolOchiqId] = useState<string | null>(null);
  const [yangiParol, setYangiParol] = useState("");
  const [royxatXato, setRoyxatXato] = useState<string | null>(null);
  const [royxatMuvaffaqiyat, setRoyxatMuvaffaqiyat] = useState<string | null>(
    null
  );

  const filtrlanganOqituvchilar = useMemo(() => {
    const q = qidiruv.trim().toLowerCase();
    return oqituvchilar.filter((o) => {
      if (holatFiltr === "faol" && !o.faol) return false;
      if (holatFiltr === "bloklangan" && o.faol) return false;
      if (q) {
        const mos =
          o.ism.toLowerCase().includes(q) ||
          (o.email?.toLowerCase().includes(q) ?? false) ||
          (o.telefon?.toLowerCase().includes(q) ?? false);
        if (!mos) return false;
      }
      return true;
    });
  }, [oqituvchilar, qidiruv, holatFiltr]);

  const sonlar = useMemo(() => {
    const faol = oqituvchilar.filter((o) => o.faol).length;
    const bloklangan = oqituvchilar.filter((o) => !o.faol).length;
    return { jami: oqituvchilar.length, faol, bloklangan };
  }, [oqituvchilar]);

  async function malumotlarniYangila() {
    setYangilanmoqda(true);
    setRoyxatXato(null);
    try {
      const [oRes, sRes] = await Promise.all([
        fetch("/api/admin/oqituvchilar", { cache: "no-store" }),
        fetch("/api/admin/statistika", { cache: "no-store" }),
      ]);
      if (oRes.ok) {
        const oData = (await oRes.json()) as { oqituvchilar?: Oqituvchi[] };
        if (oData.oqituvchilar) setOqituvchilar(oData.oqituvchilar);
      }
      if (sRes.ok) {
        const sData = (await sRes.json()) as { statistika?: AdminStatistika };
        if (sData.statistika) setStatistika(sData.statistika);
      }
    } catch {
      setRoyxatXato("Ma'lumotlarni yangilab bo'lmadi. Qayta urinib ko'ring.");
    } finally {
      setYangilanmoqda(false);
    }
  }

  async function oqituvchiQoshish(e: FormEvent) {
    e.preventDefault();
    setFormaXato(null);
    setYaratildiXabar(null);

    if (ism.trim().length < 2) {
      setFormaXato("O'qituvchi ismini kiriting (kamida 2 ta belgi).");
      return;
    }
    if (!email.trim() && !telefon.trim()) {
      setFormaXato("Email yoki telefon raqamidan kamida bittasini kiriting.");
      return;
    }
    if (parol.length < 6) {
      setFormaXato("Boshlang'ich parol kamida 6 ta belgi bo'lishi kerak.");
      return;
    }

    setQoshilmoqda(true);
    try {
      const res = await fetch("/api/admin/oqituvchilar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ism: ism.trim(),
          email: email.trim() || undefined,
          telefon: telefon.trim() || undefined,
          parol,
        }),
      });
      const data = (await res.json()) as {
        oqituvchi?: Oqituvchi;
        xato?: string;
      };

      if (!res.ok || !data.oqituvchi) {
        setFormaXato(data.xato ?? "O'qituvchini qo'shib bo'lmadi.");
        return;
      }

      const yaratilgan = data.oqituvchi;
      setOqituvchilar((oldingi) => [yaratilgan, ...oldingi]);
      setYaratildiXabar({
        ism: yaratilgan.ism,
        login: yaratilgan.email || yaratilgan.telefon || "",
        parol,
      });
      setIsm("");
      setEmail("");
      setTelefon("");
      setParol("");

      // Statistikani yangilaymiz
      const sRes = await fetch("/api/admin/statistika", { cache: "no-store" });
      if (sRes.ok) {
        const sData = (await sRes.json()) as { statistika?: AdminStatistika };
        if (sData.statistika) setStatistika(sData.statistika);
      }
    } catch {
      setFormaXato("Tarmoq xatosi. Qayta urinib ko'ring.");
    } finally {
      setQoshilmoqda(false);
    }
  }

  async function holatniOzgartir(oqituvchi: Oqituvchi) {
    setRoyxatXato(null);
    setRoyxatMuvaffaqiyat(null);
    setAmaldaId(oqituvchi.id);

    try {
      const res = await fetch(`/api/admin/oqituvchilar/${oqituvchi.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ faol: !oqituvchi.faol }),
      });
      const data = (await res.json()) as {
        oqituvchi?: Oqituvchi;
        xato?: string;
      };

      if (!res.ok || !data.oqituvchi) {
        setRoyxatXato(data.xato ?? "Holatni o'zgartirib bo'lmadi.");
        return;
      }

      const yangilangan = data.oqituvchi;
      setOqituvchilar((oldingi) =>
        oldingi.map((o) => (o.id === yangilangan.id ? yangilangan : o))
      );
      setRoyxatMuvaffaqiyat(
        yangilangan.faol
          ? `${yangilangan.ism} qayta faollashtirildi.`
          : `${yangilangan.ism} bloklandi. Tizimga kirishi to'xtatildi.`
      );

      const sRes = await fetch("/api/admin/statistika", { cache: "no-store" });
      if (sRes.ok) {
        const sData = (await sRes.json()) as { statistika?: AdminStatistika };
        if (sData.statistika) setStatistika(sData.statistika);
      }
    } catch {
      setRoyxatXato("Tarmoq xatosi. Qayta urinib ko'ring.");
    } finally {
      setAmaldaId(null);
    }
  }

  async function parolniTikla(oqituvchi: Oqituvchi) {
    setRoyxatXato(null);
    setRoyxatMuvaffaqiyat(null);

    if (yangiParol.length < 6) {
      setRoyxatXato("Yangi parol kamida 6 ta belgidan iborat bo'lishi kerak.");
      return;
    }

    setAmaldaId(oqituvchi.id);
    try {
      const res = await fetch(`/api/admin/oqituvchilar/${oqituvchi.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ yangiParol }),
      });
      const data = (await res.json()) as { xato?: string };

      if (!res.ok) {
        setRoyxatXato(data.xato ?? "Parolni tiklab bo'lmadi.");
        return;
      }

      setRoyxatMuvaffaqiyat(
        `${oqituvchi.ism} uchun yangi parol saqlandi.`
      );
      setParolOchiqId(null);
      setYangiParol("");
    } catch {
      setRoyxatXato("Tarmoq xatosi. Qayta urinib ko'ring.");
    } finally {
      setAmaldaId(null);
    }
  }

  async function kirishMalumotiniNusxala() {
    if (!yaratildiXabar) return;
    const matn = `Onlayn Kuzatuv kirish ma'lumotlari\nLogin: ${yaratildiXabar.login}\nParol: ${yaratildiXabar.parol}`;
    try {
      await navigator.clipboard.writeText(matn);
      setNusxalandi(true);
      setTimeout(() => setNusxalandi(false), 2000);
    } catch {
      // Clipboard ruxsati bo'lmasa jim o'tamiz
    }
  }

  return (
    <div className="space-y-6">
      {/* Sarlavha */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-heading text-[24px] font-semibold text-[#111827]">
              Texnik admin paneli
            </h1>
            {statistika.manba === "sinov" && (
              <Badge variant="ogohlantirish">Lokal sinov rejimi</Badge>
            )}
          </div>
          <p className="mt-1 text-[14px] text-[#4B5563]">
            O&apos;qituvchi akkauntlarini boshqarish va haftalik platforma
            statistikasi.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={malumotlarniYangila}
          disabled={yangilanmoqda}
        >
          <RefreshCw
            className={`h-4 w-4 ${yangilanmoqda ? "animate-spin" : ""}`}
          />
          Yangilash
        </Button>
      </div>

      {/* Statistika kartalari */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#4B5563]">
                Haftalik sessiyalar (7 kun)
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#1E3A5F]/10 text-[#1E3A5F]">
                <CalendarDays className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 font-heading text-[28px] font-semibold text-[#111827] tabular-nums">
              {statistika.haftalikSessiyalar}
            </div>
            <div className="mt-1 text-[12px] text-[#4B5563] tabular-nums">
              {statistika.haftalikDarslar} dars · {statistika.haftalikImtihonlar}{" "}
              imtihon
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#4B5563]">
                Faol o&apos;qituvchilar
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#F0FDF4] text-[#15803D]">
                <Users className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 font-heading text-[28px] font-semibold text-[#111827] tabular-nums">
              {statistika.faolOqituvchilar}
            </div>
            <div className="mt-1 text-[12px] text-[#4B5563] tabular-nums">
              Jami {statistika.jamiOqituvchilar} ·{" "}
              {statistika.bloklanganOqituvchilar} bloklangan
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#4B5563]">
                Saqlangan videolar (R2)
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#F3F4F6] text-[#111827]">
                <Film className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 font-heading text-[28px] font-semibold text-[#111827] tabular-nums">
              {statistika.saqlanganVideolar}
            </div>
            <div className="mt-1 text-[12px] text-[#4B5563] tabular-nums">
              Hajmi: {formatHajm(statistika.videolarHajmiBayt)} ·{" "}
              {statistika.r2Ulangan ? "R2 ulangan" : "R2 sinov"}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Asosiy 2 ustun: Yangi o'qituvchi + Ro'yxat */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chap ustun: Yangi o'qituvchi qo'shish */}
        <Card className="lg:col-span-4 lg:self-start">
          <CardHeader className="border-b border-[#E5E7EB]">
            <CardTitle className="flex items-center gap-2 text-[18px] font-semibold">
              <UserPlus className="h-4 w-4 text-[#1E3A5F]" />
              Yangi o&apos;qituvchi qo&apos;shish
            </CardTitle>
            <p className="text-[13px] text-[#4B5563]">
              Akkaunt Supabase Auth va o&apos;qituvchilar jadvalida bir vaqtda
              yaratiladi.
            </p>
          </CardHeader>

          <CardContent className="p-5">
            <form onSubmit={oqituvchiQoshish} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-ism"
                  className="block text-[14px] font-medium text-[#111827]"
                >
                  Ism-familiya
                </label>
                <Input
                  id="admin-ism"
                  type="text"
                  placeholder="Masalan: Dilshod Karimov"
                  value={ism}
                  onChange={(e) => setIsm(e.target.value)}
                  disabled={qoshilmoqda}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="block text-[14px] font-medium text-[#111827]"
                >
                  Email
                </label>
                <Input
                  id="admin-email"
                  type="email"
                  placeholder="oqituvchi@markaz.uz"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={qoshilmoqda}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-telefon"
                  className="block text-[14px] font-medium text-[#111827]"
                >
                  Telefon raqami
                </label>
                <Input
                  id="admin-telefon"
                  type="tel"
                  placeholder="+998901234567"
                  value={telefon}
                  onChange={(e) => setTelefon(e.target.value)}
                  disabled={qoshilmoqda}
                />
                <p className="text-[12px] text-[#4B5563]">
                  Email yoki telefon raqamidan kamida bittasi kiritilishi shart.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-parol"
                    className="block text-[14px] font-medium text-[#111827]"
                  >
                    Boshlang&apos;ich parol
                  </label>
                  <button
                    type="button"
                    onClick={() => setParol(tasodifiyParolYarat())}
                    className="text-[12px] font-medium text-[#1E3A5F] hover:underline"
                    disabled={qoshilmoqda}
                  >
                    Avto yaratish
                  </button>
                </div>
                <Input
                  id="admin-parol"
                  type="text"
                  placeholder="Kamida 6 ta belgi"
                  value={parol}
                  onChange={(e) => setParol(e.target.value)}
                  disabled={qoshilmoqda}
                  required
                />
              </div>

              {formaXato && (
                <div className="flex items-start gap-2 rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-[13px] text-[#B91C1C]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formaXato}</span>
                </div>
              )}

              {yaratildiXabar && (
                <div className="space-y-2 rounded-[6px] border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-[13px] text-[#15803D]">
                  <div className="flex items-center gap-2 font-medium">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{yaratildiXabar.ism} qo&apos;shildi</span>
                  </div>
                  <div className="space-y-0.5 text-[12px] text-[#111827]">
                    <div>
                      Login: <code>{yaratildiXabar.login}</code>
                    </div>
                    <div>
                      Parol: <code>{yaratildiXabar.parol}</code>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={kirishMalumotiniNusxala}
                    className="w-full"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {nusxalandi
                      ? "Nusxalandi"
                      : "Kirish ma'lumotini nusxalash"}
                  </Button>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={qoshilmoqda}>
                {qoshilmoqda ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
                O&apos;qituvchi qo&apos;shish
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* O'ng ustun: O'qituvchilar ro'yxati */}
        <Card className="lg:col-span-8">
          <CardHeader className="space-y-4 border-b border-[#E5E7EB]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-[18px] font-semibold">
                O&apos;qituvchilar ro&apos;yxati
              </CardTitle>

              {/* Tezkor filtrlar */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { kalit: "barchasi", matn: `Barchasi (${sonlar.jami})` },
                    { kalit: "faol", matn: `Faol (${sonlar.faol})` },
                    {
                      kalit: "bloklangan",
                      matn: `Bloklangan (${sonlar.bloklangan})`,
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.kalit}
                    type="button"
                    onClick={() => setHolatFiltr(item.kalit)}
                    className={`rounded-[6px] px-2.5 py-1 text-[12px] font-medium transition-colors tabular-nums ${
                      holatFiltr === item.kalit
                        ? "bg-[#1E3A5F] text-white"
                        : "border border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]"
                    }`}
                  >
                    {item.matn}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B5563]" />
              <Input
                type="search"
                placeholder="Ism, email yoki telefon bo'yicha qidirish..."
                value={qidiruv}
                onChange={(e) => setQidiruv(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {royxatXato && (
              <div className="mx-5 mt-4 flex items-start gap-2 rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-[13px] text-[#B91C1C]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{royxatXato}</span>
              </div>
            )}

            {royxatMuvaffaqiyat && (
              <div className="mx-5 mt-4 flex items-start gap-2 rounded-[6px] border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2.5 text-[13px] text-[#15803D]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{royxatMuvaffaqiyat}</span>
              </div>
            )}

            {filtrlanganOqituvchilar.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-[14px] font-medium text-[#111827]">
                  Mos o&apos;qituvchi topilmadi
                </p>
                <p className="mt-1 text-[13px] text-[#4B5563]">
                  Qidiruv so&apos;zini o&apos;zgartiring yoki chap tomondan
                  yangi o&apos;qituvchi qo&apos;shing.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E5E7EB]">
                {filtrlanganOqituvchilar.map((o) => {
                  const ozi = o.id === joriyAdminId;
                  const yuklanmoqda = amaldaId === o.id;
                  const parolOchiq = parolOchiqId === o.id;

                  return (
                    <div key={o.id} className="px-5 py-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[15px] font-medium text-[#111827]">
                              {o.ism}
                            </span>
                            {o.rol === "admin" && (
                              <Badge variant="asosiy">
                                <Shield className="h-3 w-3" />
                                Admin
                              </Badge>
                            )}
                            {ozi && <Badge variant="neytral">Siz</Badge>}
                            <Badge variant={o.faol ? "muvaffaqiyat" : "xato"}>
                              {o.faol ? "Faol" : "Bloklangan"}
                            </Badge>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-[#4B5563]">
                            {o.email && <span>{o.email}</span>}
                            {o.telefon && (
                              <span className="tabular-nums">{o.telefon}</span>
                            )}
                            <span className="text-[12px] tabular-nums">
                              Qo&apos;shilgan: {formatSana(o.yaratilgan_vaqt)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={yuklanmoqda}
                            onClick={() => {
                              if (parolOchiq) {
                                setParolOchiqId(null);
                                setYangiParol("");
                              } else {
                                setParolOchiqId(o.id);
                                setYangiParol("");
                                setRoyxatXato(null);
                              }
                            }}
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            Parolni tiklash
                          </Button>

                          <Button
                            type="button"
                            variant={o.faol ? "destructive" : "secondary"}
                            size="sm"
                            disabled={ozi || yuklanmoqda}
                            onClick={() => holatniOzgartir(o)}
                            title={
                              ozi
                                ? "O'z admin akkauntingizni bloklay olmaysiz"
                                : undefined
                            }
                          >
                            {yuklanmoqda ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : o.faol ? (
                              <Ban className="h-3.5 w-3.5" />
                            ) : (
                              <UserCheck className="h-3.5 w-3.5 text-[#15803D]" />
                            )}
                            {o.faol ? "Bloklash" : "Faollashtirish"}
                          </Button>
                        </div>
                      </div>

                      {parolOchiq && (
                        <div className="mt-3 flex flex-col gap-2 rounded-[6px] border border-[#E5E7EB] bg-[#F8F9FA] p-3 sm:flex-row sm:items-center">
                          <Input
                            type="text"
                            placeholder="Yangi parol (kamida 6 belgi)"
                            value={yangiParol}
                            onChange={(e) => setYangiParol(e.target.value)}
                            disabled={yuklanmoqda}
                            className="h-9 bg-white sm:flex-1"
                          />
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              disabled={yuklanmoqda}
                              onClick={() =>
                                setYangiParol(tasodifiyParolYarat())
                              }
                            >
                              Avto
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              disabled={yuklanmoqda}
                              onClick={() => parolniTikla(o)}
                            >
                              {yuklanmoqda && (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              )}
                              Saqlash
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              disabled={yuklanmoqda}
                              onClick={() => {
                                setParolOchiqId(null);
                                setYangiParol("");
                              }}
                            >
                              Bekor
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
