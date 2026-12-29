import { redirect } from "next/navigation";
import { TopNav } from "@/components/top-nav";
import { XonaRoyxat } from "@/components/xona-royxat";
import { getJoriySessiya, getSupabaseUserClient } from "@/lib/auth";
import { xonalarRoyxatiniOlish } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const sessiya = await getJoriySessiya();
  if (!sessiya) {
    redirect("/kirish");
  }

  const supabaseClient = sessiya.accessToken
    ? getSupabaseUserClient(sessiya.accessToken)
    : null;

  const { xonalar, manba } = await xonalarRoyxatiniOlish({
    oqituvchiId: sessiya.oqituvchi.id,
    supabaseClient,
  });

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <TopNav
        faol="xonalar"
        oqituvchiIsm={sessiya.oqituvchi.ism}
        oqituvchiRoli={sessiya.oqituvchi.rol}
      />
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
        <XonaRoyxat xonalar={xonalar} manba={manba} />
      </main>
    </div>
  );
}
