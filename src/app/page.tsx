import { TopNav } from "@/components/top-nav";
import { XonaRoyxat } from "@/components/xona-royxat";
import { xonalarRoyxatiniOlish } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { xonalar, manba } = await xonalarRoyxatiniOlish();

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <TopNav faol="xonalar" />
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
        <XonaRoyxat xonalar={xonalar} manba={manba} />
      </main>
    </div>
  );
}
