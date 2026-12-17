"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function RequestDeleteButton({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function remove() {
    if (loading || !confirm("Obrisati ovaj zahtjev? Nestaje sa sajta i majstori ga više ne vide.")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/requests/${requestId}/delete`, { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; error?: string };
      if (!data.success) alert(data.error ?? "Greška");
      router.refresh();
    } catch {
      alert("Greška — provjerite internet.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={remove}
      disabled={loading}
      className="inline-flex h-10 items-center rounded-xl border border-red-200 bg-white px-4 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-60"
    >
      {loading ? "Brišem…" : "Obriši zahtjev"}
    </button>
  );
}
