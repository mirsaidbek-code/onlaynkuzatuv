import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { KuzatuvPaneli } from "@/components/kuzatuv-paneli";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getJoriySessiya, getSupabaseUserClient } from "@/lib/auth";
import { xonaniKodBoyichaOlish, xonaYopilganmi } from "@/lib/supabase";

export const dynamic = "force-dynamic";

interface PanelPageProps {
  params: Promise<{ kod: string }>;
}

export default async function OqituvchiPanelPage({ params }: PanelPageProps) {
  const { kod } = await params;
  const sessiya = await getJoriySessiya();
  if (!sessiya) {
    redirect(`/kirish?keyingi=${encodeURIComponent(`/panel/${kod}`)}`);
  }

  const supabaseClient = sessiya.accessToken
    ? getSupabaseUserClient(sessiya.accessToken)
    : null;

  const xona = await xonaniKodBoyichaOlish(kod, {
    oqituvchiId: sessiya.oqituvchi.id,
    supabaseClient,
  });

  if (!xona) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F9FA] px-4">
        <Card className="w-full max-w-[440px]">
          <CardContent className="flex flex-col items-center p-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[8px] bg-[#FEF2F2] text-[#B91C1C]">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h1 className="font-heading text-[20px] font-semibold text-[#111827]">
              Xona topilmadi yoki ruxsat yo&apos;q
            </h1>
            <p className="mt-2 text-[14px] text-[#4B5563]">
              Bu xona mavjud emas yoki boshqa o&apos;qituvchiga tegishli.
            </p>
            <Button asChild className="mt-6">
              <Link href="/">Xonalar ro&apos;yxatiga qaytish</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (xonaYopilganmi(xona.holat)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F9FA] px-4">
        <Card className="w-full max-w-[440px]">
          <CardContent className="flex flex-col items-center p-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[8px] bg-[#F3F4F6] text-[#4B5563]">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h1 className="font-heading text-[20px] font-semibold text-[#111827]">
              Bu xona yakunlangan
            </h1>
            <p className="mt-2 text-[14px] text-[#4B5563]">
              Yopilgan xonaga qayta kirish bloklangan. Saqlangan video yozuv va
              hodisalar jurnalini arxivdan ko&apos;rishingiz mumkin.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <Button asChild variant="secondary">
                <Link href="/">Xonalar ro&apos;yxati</Link>
              </Button>
              <Button asChild>
                <Link href="/arxiv">Arxivga o&apos;tish</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  return <KuzatuvPaneli xona={xona} />;
}
