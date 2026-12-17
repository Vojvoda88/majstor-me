"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, X, Loader2 } from "lucide-react";

async function call(path: string, body?: object) {
  const res = await fetch(`/api/admin${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = (await res.json().catch(() => ({}))) as { success?: boolean; error?: string };
  if (!json.success) throw new Error(json.error ?? "Greška");
}

/** Novi majstor: samo Odobri ili Odbij, na vrhu stranice. */
export function HandymanDecisionBar({ handymanId, undo = false }: { handymanId: string; undo?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function run(kind: "approve" | "reject") {
    if (loading) return;
    if (kind === "reject" && !confirm("Odbiti ovog majstora? Neće moći da prima poslove.")) return;
    setLoading(kind);
    try {
      await call(`/handymen/${handymanId}/${kind}`);
      router.refresh();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 shadow-md sm:p-4">
      <p className="text-sm font-bold text-amber-900">{undo ? "Majstor je odbijen / zabranjen. Pogriješio si? Možeš poništiti." : "Novi majstor čeka tvoju odluku"}</p>
      <div className="mt-2.5 grid grid-cols-[1fr_auto] gap-2">
        <button
          type="button"
          onClick={() => run("approve")}
          disabled={!!loading}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-base font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
        >
          {loading === "approve" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5" strokeWidth={3} />}
          {undo ? "Poništi i odobri majstora" : "Odobri majstora"}
        </button>
        {undo ? null : (
        <button
          type="button"
          onClick={() => run("reject")}
          disabled={!!loading}
          className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-60"
        >
          {loading === "reject" ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" strokeWidth={3} />}
          Odbij
        </button>
        )}
      </div>
      <p className="mt-2 text-xs text-amber-900/80">Kad odobriš, majstor odmah počinje da dobija poslove za svoje usluge.</p>
    </div>
  );
}

/** Rijetke akcije za već odobrenog majstora. */
export function HandymanMoreActions({
  handymanId,
  verified,
  suspended,
  banned,
}: {
  handymanId: string;
  verified: boolean;
  suspended: boolean;
  banned: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function run(path: string, question: string | null, body?: object) {
    if (loading || (question && !confirm(question))) return;
    setLoading(true);
    try {
      await call(`/handymen/${handymanId}/${path}`, body);
      router.refresh();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const btn = "inline-flex h-10 items-center rounded-xl border px-4 text-sm font-bold disabled:opacity-60";

  return (
    <div className="flex flex-wrap gap-2">
      {verified ? (
        <button type="button" disabled={loading} onClick={() => run("verify", null, { status: "REJECTED" })} className={`${btn} border-slate-300 bg-white text-slate-700`}>
          Skini oznaku „Provjeren“
        </button>
      ) : (
        <button type="button" disabled={loading} onClick={() => run("verify", null, { status: "VERIFIED" })} className={`${btn} border-emerald-300 bg-emerald-50 text-emerald-800`}>
          Označi kao „Provjeren“
        </button>
      )}
      {suspended ? (
        <button type="button" disabled={loading} onClick={() => run("unsuspend", null)} className={`${btn} border-slate-300 bg-white text-slate-700`}>
          Vrati na sajt
        </button>
      ) : !banned ? (
        <button type="button" disabled={loading} onClick={() => run("suspend", "Pauzirati majstora? Privremeno ne dobija poslove.")} className={`${btn} border-amber-300 bg-white text-amber-700`}>
          Pauziraj
        </button>
      ) : null}
      {banned ? (
        <button type="button" disabled={loading} onClick={() => run("unban", null)} className={`${btn} border-slate-300 bg-white text-slate-700`}>
          Ukloni zabranu
        </button>
      ) : (
        <button type="button" disabled={loading} onClick={() => run("ban", "Zabraniti nalog? Majstor više ne može da koristi sajt.")} className={`${btn} border-red-200 bg-white text-red-700`}>
          Zabrani nalog
        </button>
      )}
    </div>
  );
}
