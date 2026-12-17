"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Ban, Trash2, Loader2 } from "lucide-react";

type Props = {
  requestId: string;
  requesterPhone: string | null;
  canTrustSafety: boolean;
};

/** Tri jasne odluke za zahtjev na čekanju: Odobri · Odbij · Spam. Stoji na vrhu stranice. */
export function RequestModerationBar({ requestId, requesterPhone, canTrustSafety }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function post(path: string, body: unknown = {}) {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    try {
      return JSON.parse(text) as { success?: boolean; error?: string };
    } catch {
      return { success: false, error: `Greška (${res.status})` };
    }
  }

  async function run(kind: "approve" | "reject" | "spam") {
    if (loading) return;
    if (kind === "reject" && !confirm("Odbiti zahtjev? Neće ići majstorima i biće sklonjen.")) return;
    if (kind === "spam" && !confirm("Označiti kao spam?")) return;
    setLoading(kind);
    try {
      if (kind === "spam" && requesterPhone && canTrustSafety) {
        if (confirm(`Blokirati i broj ${requesterPhone}, da sa njega ne mogu stizati novi zahtjevi?`)) {
          const b = await post("/api/admin/blacklist/phone", { phone: requesterPhone });
          if (!b.success) alert(b.error ?? "Broj nije blokiran.");
        }
      }
      const data = await post(`/api/admin/requests/${requestId}/${kind}`);
      if (!data.success) alert(data.error ?? "Greška");
      router.refresh();
    } catch {
      alert("Greška — provjerite internet.");
    } finally {
      setLoading(null);
    }
  }

  const spin = <Loader2 className="h-5 w-5 animate-spin" aria-hidden />;

  return (
    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 shadow-md sm:p-4">
      <p className="text-sm font-bold text-amber-900">Zahtjev čeka tvoju odluku</p>
      <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-[1fr_auto_auto]">
        <button
          type="button"
          onClick={() => run("approve")}
          disabled={!!loading}
          className="col-span-2 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 sm:col-span-1 px-4 text-base font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
        >
          {loading === "approve" ? spin : <Check className="h-5 w-5" strokeWidth={3} aria-hidden />}
          Odobri i pošalji majstorima
        </button>
        <button
          type="button"
          onClick={() => run("reject")}
          disabled={!!loading}
          className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          {loading === "reject" ? spin : <Trash2 className="h-4 w-4" aria-hidden />}
          Odbij
        </button>
        <button
          type="button"
          onClick={() => run("spam")}
          disabled={!!loading}
          className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-60"
        >
          {loading === "spam" ? spin : <Ban className="h-4 w-4" aria-hidden />}
          Spam
        </button>
      </div>
      <p className="mt-2 text-xs text-amber-900/80">
        <b>Odbij</b> = nije za sajt (greška, duplikat). <b>Spam</b> = lažan ili reklama; možeš i blokirati broj.
      </p>
    </div>
  );
}
