import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { KuzatuvPaneli } from "@/components/kuzatuv-paneli";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { xonaniKodBoyichaOlish } from "@/lib/supabase";

export const dynamic = "force-dynamic";

interface PanelPageProps {
  params: Promise<{ kod: string }>;
}

export default async function OqituvchiPanelPage({ params }: PanelPageProps) {
  const { kod } = await params;
  const xona = await xonaniKodBoyichaOlish(kod);

  if (!xona) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F9FA] px-4">
        <Card className="w-full max-w-[440px]">
          <CardContent className="flex flex-col items-center p-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[8px] bg-[#FEF2F2] text-[#B91C1C]">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h1 className="font-heading text-[20px] font-semibold text-[#111827]">
              Xona topilmadi
            </h1>
            <p className="mt-2 text-[14px] text-[#4B5563]">
              Bu kodga mos dars yoki imtihon xonasi mavjud emas.
            </p>
            <Button asChild className="mt-6">
              <Link href="/">Xonalar ro&apos;yxatiga qaytish</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return <KuzatuvPaneli xona={xona} />;
}
