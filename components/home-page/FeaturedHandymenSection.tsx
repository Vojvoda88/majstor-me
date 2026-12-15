"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { FeaturedHandymanTile } from "./featured-handyman-tile";
import { ACTIVE_PUBLIC_CATEGORY_COUNT } from "@/lib/categories";
import type { PublicHandymanListItem } from "@/lib/handymen-listing";
import { usePublicCta } from "@/hooks/use-public-cta";

type Props = {
  initialItems: PublicHandymanListItem[];
  total: number;
  pageSize?: number;
};

export function FeaturedHandymenSection({ initialItems, total, pageSize = 6 }: Props) {
  const { primaryCta } = usePublicCta();
  const [items, setItems] = useState(initialItems);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <section id="istaknuti-majstori" className="py-8 md:py-12">
      <div className="mb-5 flex items-end justify-between gap-3 md:mb-8">
        <h2 className="font-display text-[1.5rem] font-bold tracking-tight text-slate-900 sm:text-3xl">
          Istaknuti majstori
        </h2>
        <Link
          href="/categories"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
        >
          Sve usluge ({ACTIVE_PUBLIC_CATEGORY_COUNT})
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {items.map((item) => (
              <FeaturedHandymanTile key={item.id} item={item} />
            ))}
          </div>

          {hasMore ? (
            <div className="mt-5 flex flex-col items-center gap-2">
              {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
              <button
                type="button"
                onClick={loadMore}
                disabled={loading}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-slate-200/90 bg-white px-6 py-3 text-sm font-bold text-brand-navy shadow-sm transition hover:border-blue-200 hover:bg-blue-50/80 disabled:cursor-not-allowed disabled:opacity-60 md:text-[15px]"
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

          <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl bg-blue-50 px-5 py-5 text-center sm:flex-row sm:justify-between sm:text-left">
            <p className="text-[15px] font-semibold text-slate-800">
              Ne znate koga da zovete? Pošaljite jedan zahtjev — javiće vam se majstori kojima posao odgovara.
            </p>
            <Link
              href={primaryCta.href}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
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
