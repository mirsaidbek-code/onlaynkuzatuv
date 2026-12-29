import { redirect } from "next/navigation";
import { AdminPanel } from "@/components/admin-panel";
import { TopNav } from "@/components/top-nav";
import {
  getAdminSessiya,
  getJoriySessiya,
  getSinovOqituvchilar,
} from "@/lib/auth";
import {
  adminStatistikaOlish,
  getSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase";
import type { Oqituvchi } from "@/lib/types";

export const dynamic = "force-dynamic";

async function oqituvchilarRoyxati(): Promise<Oqituvchi[]> {
  if (isSupabaseConfigured()) {
    const adminClient = getSupabaseServerClient();
    if (adminClient) {
      const { data, error } = await adminClient
        .from("oqituvchilar")
        .select(
          "id, auth_user_id, ism, email, telefon, rol, faol, yaratilgan_vaqt"
        )
        .order("yaratilgan_vaqt", { ascending: false });

      if (!error && data) {
        return data as Oqituvchi[];
      }
    }
  }

  return getSinovOqituvchilar().map(({ parol: _parol, ...toza }) => {
    void _parol;
    return toza;
  });
}

export default async function AdminSahifa() {
  const joriy = await getJoriySessiya();
  if (!joriy) {
    redirect("/kirish?keyingi=/admin");
  }

  const adminSessiya = await getAdminSessiya();
  if (!adminSessiya) {
    redirect("/");
  }

  const [oqituvchilar, statistika] = await Promise.all([
    oqituvchilarRoyxati(),
    adminStatistikaOlish(getSinovOqituvchilar()),
  ]);

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <TopNav
        faol="admin"
        oqituvchiIsm={adminSessiya.oqituvchi.ism}
        oqituvchiRoli={adminSessiya.oqituvchi.rol}
      />
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
        <AdminPanel
          joriyAdminId={adminSessiya.oqituvchi.id}
          boshlangichOqituvchilar={oqituvchilar}
          boshlangichStatistika={statistika}
        />
      </main>
    </div>
  );
}
