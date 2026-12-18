"use client";

import { useEffect, useState } from "react";
import { Star, Loader2, Check } from "lucide-react";

type H = { id: string; name: string; avatarUrl: string | null; rating: number | null };

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("") || "M";
}

function HandymanRating({ requestId, sig, h }: { requestId: string; sig: string; h: H }) {
  const [rating, setRating] = useState<number>(h.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [saved, setSaved] = useState(h.rating != null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(value: number) {
    setRating(value);
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/requests/${encodeURIComponent(requestId)}/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ s: sig, handymanId: h.id, rating: value, comment: comment || undefined }),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean; error?: string };
      if (!json.success) throw new Error(json.error ?? "Greška");
      setSaved(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const shown = hover || rating;
  return (
    <li className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm">
      <div className="flex items-center gap-3">
        {h.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={h.avatarUrl} alt="" className="h-11 w-11 rounded-xl object-cover" />
        ) : (
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-navy text-sm font-extrabold text-amber-400">
            {initials(h.name)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-slate-900">{h.name}</p>
          <p className="text-xs text-slate-500">{saved ? "Hvala, ocjena je sačuvana" : "Dodirnite zvjezdice"}</p>
        </div>
        {busy ? <Loader2 className="h-5 w-5 animate-spin text-slate-400" /> : saved ? <Check className="h-5 w-5 text-emerald-600" /> : null}
      </div>
      <div className="mt-3 flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} od 5`}
            disabled={busy}
            onMouseEnter={() => setHover(n)}
            onClick={() => void save(n)}
            className="p-1"
          >
            <Star className={`h-9 w-9 ${n <= shown ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} strokeWidth={1.5} />
          </button>
        ))}
      </div>
      {rating > 0 ? (
        <div className="mt-2 flex gap-2">
          <input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={500}
            placeholder="Komentar (nije obavezno)"
            className="h-11 min-w-0 flex-1 rounded-xl border border-slate-300 px-3 text-sm"
          />
          <button
            type="button"
            disabled={busy || !comment.trim()}
            onClick={() => void save(rating)}
            className="h-11 rounded-xl bg-brand-navy px-4 text-sm font-bold text-white disabled:opacity-40"
          >
            Sačuvaj
          </button>
        </div>
      ) : null}
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
    </li>
  );
}

export function RateHandymen({ requestId, sig }: { requestId: string; sig: string }) {
  const [list, setList] = useState<H[] | null>(null);

  useEffect(() => {
    fetch(`/api/requests/${encodeURIComponent(requestId)}/rate?s=${encodeURIComponent(sig)}`)
      .then((r) => r.json())
      .then((j: { success?: boolean; data?: { handymen: H[] } }) => setList(j.success && j.data ? j.data.handymen : []))
      .catch(() => setList([]));
  }, [requestId, sig]);

  if (!list || list.length === 0) return null;
  return (
    <div className="mt-8">
      <h2 className="text-lg font-bold text-slate-900">Ocijenite majstora</h2>
      <p className="mt-1 text-sm text-slate-600">Vaša ocjena pomaže drugima da izaberu dobrog majstora.</p>
      <ul className="mt-4 space-y-3">
        {list.map((h) => (
          <HandymanRating key={h.id} requestId={requestId} sig={sig} h={h} />
        ))}
      </ul>
    </div>
  );
}
