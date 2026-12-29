import { redirect } from "next/navigation";
import { KirishForma } from "@/components/kirish-forma";
import { getJoriySessiya } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function xavfsizKeyingiManzil(qiymat?: string): string {
  if (!qiymat) return "/";
  if (!qiymat.startsWith("/") || qiymat.startsWith("//") || qiymat.startsWith("/kirish")) {
    return "/";
  }
  return qiymat;
}

export default async function KirishSahifa({
  searchParams,
}: {
  searchParams: Promise<{ keyingi?: string }>;
}) {
  const [sessiya, params] = await Promise.all([
    getJoriySessiya(),
    searchParams,
  ]);

  const keyingiManzil = xavfsizKeyingiManzil(params.keyingi);

  if (sessiya) {
    redirect(keyingiManzil);
  }

  return (
    <KirishForma
      keyingiManzil={keyingiManzil}
      sinovRejimi={!isSupabaseConfigured()}
    />
  );
}
