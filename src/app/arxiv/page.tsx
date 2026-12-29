import { redirect } from "next/navigation";
import { ArxivRoyxat } from "@/components/arxiv-royxat";
import { TopNav } from "@/components/top-nav";
import { getJoriySessiya, getSupabaseUserClient } from "@/lib/auth";
import { yozuvlarRoyxatiniOlish } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function ArxivSahifa({
  searchParams,
}: {
  searchParams: Promise<{ saqlandi?: string }>;
}) {
  const sessiya = await getJoriySessiya();
  if (!sessiya) {
    redirect("/kirish?keyingi=/arxiv");
  }

  const supabaseClient = sessiya.accessToken
    ? getSupabaseUserClient(sessiya.accessToken)
    : null;

  const [{ yozuvlar, manba }, params] = await Promise.all([
    yozuvlarRoyxatiniOlish({
      oqituvchiId: sessiya.oqituvchi.id,
      supabaseClient,
    }),
    searchParams,
  ]);

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <TopNav
        faol="arxiv"
        oqituvchiIsm={sessiya.oqituvchi.ism}
        oqituvchiRoli={sessiya.oqituvchi.rol}
      />
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
        <ArxivRoyxat
          boshlangichYozuvlar={yozuvlar}
          manba={manba}
          saqlandiBanner={params.saqlandi === "1"}
        />
      </main>
    </div>
  );
}
