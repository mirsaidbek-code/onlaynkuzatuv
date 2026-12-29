import { redirect } from "next/navigation";
import { TopNav } from "@/components/top-nav";
import { YangiXonaForma } from "@/components/yangi-xona-forma";
import { getJoriySessiya } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function YangiXonaSahifa() {
  const sessiya = await getJoriySessiya();
  if (!sessiya) {
    redirect("/kirish?keyingi=/yangi-xona");
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <TopNav
        faol="yangi-xona"
        oqituvchiIsm={sessiya.oqituvchi.ism}
        oqituvchiRoli={sessiya.oqituvchi.rol}
      />
      <YangiXonaForma />
    </div>
  );
}
