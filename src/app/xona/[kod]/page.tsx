import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { OquvchiXona } from "@/components/oquvchi-xona";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { xonaniKodBoyichaOlish } from "@/lib/supabase";

export const dynamic = "force-dynamic";

interface XonaPageProps {
  params: Promise<{ kod: string }>;
}

export default async function OquvchiXonaPage({ params }: XonaPageProps) {
  const { kod } = await params;
  const xona = await xonaniKodBoyichaOlish(kod);

  if (!xona || xona.holat === "yakunlandi" || xona.holat === "muddati_otdi") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F9FA] px-4">
        <Card className="w-full max-w-[440px]">
          <CardContent className="flex flex-col items-center p-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[8px] bg-[#FEF2F2] text-[#B91C1C]">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h1 className="font-heading text-[20px] font-semibold text-[#111827]">
              Xona topilmadi yoki yopilgan
            </h1>
            <p className="mt-2 text-[14px] text-[#4B5563]">
              Havola noto&apos;g&apos;ri bo&apos;lishi yoki dars yakunlangan
              bo&apos;lishi mumkin. O&apos;qituvchingizdan yangi havola so&apos;rang.
            </p>
            <Button asChild variant="secondary" className="mt-6">
              <Link href="/">Bosh sahifaga o&apos;tish</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return <OquvchiXona xona={xona} />;
}
