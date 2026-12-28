import { ArxivRoyxat } from "@/components/arxiv-royxat";
import { TopNav } from "@/components/top-nav";
import { yozuvlarRoyxatiniOlish } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function ArxivSahifa({
  searchParams,
}: {
  searchParams: Promise<{ saqlandi?: string }>;
}) {
  const [{ yozuvlar, manba }, params] = await Promise.all([
    yozuvlarRoyxatiniOlish(),
    searchParams,
  ]);

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <TopNav faol="arxiv" />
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
