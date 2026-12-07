"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { PriceGuide } from "@/lib/price-guide";

type Answer = { min: string; max: string };

function toNum(s: string): number | undefined {
  const v = parseFloat(s.replace(",", ".").trim());
  return Number.isFinite(v) && v >= 0 ? v : undefined;
}

/**
 * Anketa za majstore: izbor zanata → stavke iz cjenovnika sa poljima "od / do".
 * Sve je opciono; šalje se samo ono što je upisano.
 */
export function PriceSurveyForm({ guides }: { guides: Pick<PriceGuide, "slug" | "name" | "items">[] }) {
  const searchParams = useSearchParams();
  const [slug, setSlug] = useState<string>("");
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [minCallout, setMinCallout] = useState("");
  const [city, setCity] = useState("");
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [doneSlugs, setDoneSlugs] = useState<string[]>([]);

  useEffect(() => {
    const z = searchParams?.get("zanat");
    if (z && guides.some((g) => g.slug === z)) setSlug(z);
  }, [searchParams, guides]);

  const guide = useMemo(() => guides.find((g) => g.slug === slug), [guides, slug]);

  function reset(nextSlug: string) {
    setSlug(nextSlug);
    setAnswers({});
    setMinCallout("");
    setComment("");
    setStatus("idle");
    setError("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!guide) return;
    const payload: Record<string, { min?: number; max?: number }> = {};
    for (const [id, a] of Object.entries(answers)) {
      const min = toNum(a.min);
      const max = toNum(a.max);
      if (min != null || max != null) payload[id] = { min, max };
    }
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/price-survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guideSlug: guide.slug,
          answers: payload,
          minCallout: toNum(minCallout),
          city: city || undefined,
          comment: comment || undefined,
          website: website || undefined,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.error || "Greška pri slanju");
      setStatus("done");
      setDoneSlugs((d) => (d.includes(guide.slug) ? d : [...d, guide.slug]));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Greška pri slanju");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <p className="text-lg font-bold text-emerald-900">Hvala! Vaše cijene su sačuvane.</p>
        <p className="mt-2 text-sm text-emerald-800">
          Radite još neki posao? Izaberite drugi zanat i popunite i za njega — svaki odgovor pomaže.
        </p>
        <button
          type="button"
          onClick={() => reset("")}
          className="mt-4 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
        >
          Popuni za drugi zanat
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <label htmlFor="zanat" className="block text-sm font-semibold text-slate-800">
          Koji posao radite?
        </label>
        <select
          id="zanat"
          value={slug}
          onChange={(e) => reset(e.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        >
          <option value="">— izaberite —</option>
          {guides.map((g) => (
            <option key={g.slug} value={g.slug}>
              {g.name}
              {doneSlugs.includes(g.slug) ? " ✓" : ""}
            </option>
          ))}
        </select>
      </div>

      {guide && (
        <>
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <p className="border-b border-slate-100 p-4 text-sm text-slate-600">
              Upišite koliko <strong>vi</strong> obično naplaćujete, od – do u eurima. Preskočite stavke koje ne radite.
            </p>
            <ul className="divide-y divide-slate-100">
              {guide.items.map((i) => {
                const a = answers[i.id] ?? { min: "", max: "" };
                const set = (k: keyof Answer, v: string) =>
                  setAnswers((prev) => ({ ...prev, [i.id]: { ...a, [k]: v } }));
                return (
                  <li key={i.id} className="p-4">
                    <p className="text-[15px] font-semibold text-slate-900">{i.label}</p>
                    <p className="text-xs text-slate-500">
                      € po {i.unit}
                      {i.labor ? " · samo rad" : ""}
                      {i.note ? ` · ${i.note}` : ""}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        aria-label={`${i.label} — od`}
                        inputMode="decimal"
                        placeholder="od"
                        value={a.min}
                        onChange={(e) => set("min", e.target.value)}
                        className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-base focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                      />
                      <span className="text-slate-400">–</span>
                      <input
                        aria-label={`${i.label} — do`}
                        inputMode="decimal"
                        placeholder="do"
                        value={a.max}
                        onChange={(e) => set("max", e.target.value)}
                        className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-base focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                      />
                      <span className="text-sm text-slate-500">€ / {i.unit}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-semibold text-slate-800">Minimalna cijena dolaska / izlaska (€)</span>
              <input
                inputMode="decimal"
                value={minCallout}
                onChange={(e) => setMinCallout(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-800">Grad u kojem najviše radite</span>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                maxLength={60}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-semibold text-slate-800">Napomena (opciono)</span>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="npr. na primorju ljeti naplaćujem više, materijal kupuje klijent…"
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </label>

          {/* Honeypot protiv botova — skriveno od ljudi */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            aria-hidden
          />

          {status === "error" && <p className="text-sm font-semibold text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={status === "sending"}
            className="w-full rounded-2xl bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] px-6 py-3.5 text-base font-bold text-white shadow-btn-cta transition hover:brightness-105 disabled:opacity-60 sm:w-auto"
          >
            {status === "sending" ? "Šaljem…" : "Pošalji cijene"}
          </button>
        </>
      )}
    </form>
  );
}
