"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ChiqishTugma() {
  const router = useRouter();
  const [yuklanmoqda, setYuklanmoqda] = useState(false);

  async function chiqish() {
    setYuklanmoqda(true);
    try {
      await fetch("/api/auth/chiqish", { method: "POST" });
      router.push("/kirish");
      router.refresh();
    } finally {
      setYuklanmoqda(false);
    }
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      onClick={chiqish}
      disabled={yuklanmoqda}
      title="Tizimdan chiqish"
    >
      {yuklanmoqda ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="h-4 w-4" />
      )}
      <span className="hidden sm:inline">Chiqish</span>
    </Button>
  );
}
