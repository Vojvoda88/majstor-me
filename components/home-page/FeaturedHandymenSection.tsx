"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Loader2, Users } from "lucide-react";
import { FeaturedHandymanTile } from "./featured-handyman-tile";
import { Reveal } from "./reveal";
import { ACTIVE_PUBLIC_CATEGORY_COUNT } from "@/lib/categories";
import type { PublicHandymanListItem } from "@/lib/handymen-listing";
import { usePublicCta } from "@/hooks/use-public-cta";

type Props = {
  initialItems: PublicHandymanListItem[];
  total: number;
  /** Ukupan broj majstora za prikaz (može biti veći od učitane liste). */
  allCount?: number;
  pageSize?: number;
};

export function FeaturedHandymenSection({ initialItems, total, allCount, pageSize = 6 }: Props) {
  const { primaryCta } = usePublicCta();
  const [items, setItems] = useState(initialItems);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scroller = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const hasMore = items.length < total;
  const remaining = Math.max(0, total - items.length);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    setError(null);
    try {
      const next = page + 1;
      const params = new URLSearchParams({
        sort: "homepage",
        page: String(next),
        limit: String(pageSize),
      });
      const res = await fetch(`/api/handymen?${params.toString()}`);
      if (!res.ok) throw new Error("fetch failed");
      const data = (await res.json()) as {
        items?: PublicHandymanListItem[];
      };
      const batch = data.items ?? [];
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        const merged = [...prev];
        for (const h of batch) {
          if (!seen.has(h.id)) {
            seen.add(h.id);
            merged.push(h);
          }
        }
        return merged;
      });
      setPage(next);
    } catch {
      setError("Ne možemo učitati još majstora. Pokušajte ponovo.");
    } finally {
      setLoading(false);
    }
  }, [hasMore, loading, page, pageSize]);

  // Telefon: strelice sa strane + sami učitamo još kad kupac dođe do kraja.
  const onScroll = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const start = el.scrollLeft < 8;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - el.clientWidth * 1.2) void loadMore();
  }, [loadMore]);
  useEffect(() => {
    onScroll();
  }, [items.length, onScroll]);
  const slide = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.84, behavior: "smooth" });
  };

  return (
    <section id="istaknuti-majstori" className="py-10 md:py-20">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 md:mb-10">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-amber-600">Ekipa na terenu</p>
          <h2 className="mt-2 max-w-2xl font-display text-[1.75rem] font-bold leading-tight tracking-tight text-brand-navy sm:text-4xl">
            Istaknuti majstori
          </h2>
        </div>
        <Link
          href="/categories"
          className="hidden shrink-0 items-center gap-2 self-start rounded-2xl border border-slate-200/90 bg-white px-4 py-2.5 text-sm font-bold text-brand-navy shadow-sm transition hover:border-amber-400 hover:bg-amber-50 sm:inline-flex md:px-5 md:py-3 md:text-[15px]"
        >
          Pogledaj sve kategorije
          <span className="tabular-nums text-slate-500">({ACTIVE_PUBLIC_CATEGORY_COUNT})</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 px-5 py-10 text-center md:px-8">
          <p className="text-base font-medium text-slate-700 md:text-lg">
            Trenutno nema javnih profila za prikaz. Pogledajte usluge po kategorijama ili pošaljite zahtjev —
            majstori će vam se javiti.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-2xl bg-brand-navy px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-navy/90"
            >
              Sve kategorije
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={primaryCta.href}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-brand-navy shadow-sm transition hover:border-blue-200 hover:bg-blue-50/80"
            >
              {primaryCta.label}
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="full-bleed relative sm:mx-0">
            <div
              ref={scroller}
              onScroll={onScroll}
              className="scrollbar-hide flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 lg:gap-6"
            >
              {items.map((item, i) => (
                <Reveal key={item.id} delay={Math.min(i, 3) * 90} className="w-[84%] shrink-0 snap-center sm:w-auto">
                  <FeaturedHandymanTile item={item} />
                </Reveal>
              ))}
              {/* kraj trake na telefonu */}
              <div className="flex w-[60%] shrink-0 snap-center items-stretch sm:hidden">
                {hasMore ? (
                  <div className="flex w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-slate-300 text-sm font-bold text-slate-500">
                    <Loader2 className="h-6 w-6 animate-spin text-amber-500" aria-hidden />
                    Učitavam još majstora…
                  </div>
                ) : (
                  <Link
                    href="/categories"
                    className="bg-blueprint flex w-full flex-col items-center justify-center gap-3 rounded-3xl p-5 text-center text-white"
                  >
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-brand-navy">
                      <Users className="h-6 w-6" aria-hidden />
                    </span>
                    <span className="font-display text-lg font-extrabold leading-tight">Svi majstori po uslugama</span>
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-300">
                      Otvori <ArrowRight className="h-4 w-4" aria-hidden />
                    </span>
                  </Link>
                )}
              </div>
            </div>
            {/* strelice sa strane (telefon) */}
            <button
              type="button"
              onClick={() => slide(-1)}
              aria-label="Prethodni majstori"
              className={`absolute left-2 top-[38%] z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-brand-navy/90 text-white shadow-lg ring-2 ring-white/70 backdrop-blur transition sm:hidden ${
                edge.start ? "pointer-events-none opacity-0" : "opacity-100"
              }`}
            >
              <ChevronLeft className="h-6 w-6" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => slide(1)}
              aria-label="Još majstora"
              className={`absolute right-2 top-[38%] z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-amber-400 text-brand-navy shadow-[0_10px_24px_-8px_rgba(245,158,11,0.9)] ring-2 ring-white/80 transition sm:hidden ${
                edge.end ? "pointer-events-none opacity-0" : "animate-pulse opacity-100"
              }`}
            >
              <ChevronRight className="h-6 w-6" strokeWidth={2.6} aria-hidden />
            </button>
            <p className="mt-1 text-center text-xs font-semibold text-slate-500 sm:hidden">
              {items.length} od {Math.max(total, allCount ?? 0)} majstora · prevucite ili dodirnite strelicu
            </p>
          </div>

          {hasMore ? (
            <div className="mt-8 hidden flex-col items-center gap-2 sm:flex">
              {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
              <button
                type="button"
                onClick={loadMore}
                disabled={loading}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-slate-200/90 bg-white px-6 py-3 text-sm font-bold text-brand-navy shadow-sm transition hover:border-amber-400 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-60 md:text-[15px]"
              >
                {loading ? (
                  "Učitavanje…"
                ) : (
                  <>
                    Prikaži više
                    {remaining > 0 ? (
                      <span className="tabular-nums font-semibold text-slate-500">({remaining})</span>
                    ) : null}
                    <ChevronDown className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
                  </>
                )}
              </button>
            </div>
          ) : null}

          <div className="bg-blueprint mt-10 overflow-hidden rounded-3xl px-5 py-8 text-center text-white shadow-xl md:px-10 md:py-10">
            <p className="font-display text-xl font-extrabold tracking-tight md:text-2xl">
              Treba vam neki od ovih majstora?
            </p>
            <p className="mx-auto mt-2 max-w-xl text-sm font-medium text-slate-300 md:text-base">
              Pošaljite kratak opis posla — odgovoriće majstori koji mogu da preuzmu rad.
            </p>
            <Link
              href={primaryCta.href}
              className="btn-shine mt-5 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 px-6 py-3.5 text-sm font-extrabold text-brand-navy shadow-[0_16px_34px_-14px_rgba(245,158,11,0.9)] transition hover:brightness-105 md:text-[15px]"
            >
              {primaryCta.label}
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
