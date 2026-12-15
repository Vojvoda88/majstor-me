"use client";

import Link from "next/link";
import { ArrowRight, MapPin, Navigation } from "lucide-react";
import { SEO_LANDING_HOMEPAGE_LINKS } from "@/lib/seo-landing-config";
import { HOMEPAGE_CITIES } from "@/lib/homepage-data";
import { usePublicCta } from "@/hooks/use-public-cta";
import { Reveal } from "./reveal";

/** „Na terenu“ — gradovi i popularne kombinacije (interni linkovi za Google). */
export function SeoLandingLinks() {
  const { primaryCta } = usePublicCta();

  return (
    <section className="py-6 md:py-10">
      <Reveal>
        <div className="bg-blueprint relative overflow-hidden rounded-[1.75rem] p-6 text-white shadow-[0_34px_70px_-34px_rgba(10,22,40,0.9)] sm:p-8 md:p-12">
          {/* izohipse */}
          <svg className="pointer-events-none absolute -right-20 -top-16 h-[420px] w-[420px] text-amber-400/15" viewBox="0 0 200 200" fill="none" aria-hidden>
            {[90, 74, 58, 44, 30, 18].map((r, i) => (
              <path
                key={r}
                d={`M ${100 - r} 100 C ${100 - r} ${100 - r * 0.9}, ${100 + r * 0.8} ${100 - r}, ${100 + r} ${100 - r * 0.1} S ${100 + r * 0.3} ${100 + r}, ${100 - r} 100`}
                stroke="currentColor"
                strokeWidth={i === 0 ? 1.5 : 1}
              />
            ))}
          </svg>

          <div className="relative">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-amber-300">
              <Navigation className="h-4 w-4" aria-hidden />
              Na terenu
            </p>
            <h2 className="mt-2 max-w-xl font-display text-[1.85rem] font-bold leading-[1.1] tracking-tight sm:text-4xl">
              Majstori u vašem kraju — od primorja do sjevera
            </h2>

            <ul className="mt-6 flex flex-wrap gap-2 md:mt-8">
              {HOMEPAGE_CITIES.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/grad/${c.slug}`}
                    className="group inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 text-sm font-semibold text-slate-100 transition hover:border-amber-400 hover:bg-amber-400 hover:text-brand-navy"
                  >
                    <MapPin className="h-3.5 w-3.5 text-amber-400 transition group-hover:text-brand-navy" aria-hidden />
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-8 border-t border-dashed border-white/15 pt-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">Najtraženije</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {SEO_LANDING_HOMEPAGE_LINKS.map((item) => (
                  <li key={`${item.slug}-${item.city}`}>
                    <Link
                      href={`/${item.slug}/${item.city}`}
                      className="inline-flex min-h-[36px] items-center rounded-lg bg-white/[0.04] px-3 text-[13px] font-medium text-slate-300 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href={primaryCta.href}
                className="btn-shine inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 px-6 text-[15px] font-extrabold text-brand-navy shadow-[0_16px_34px_-14px_rgba(245,158,11,0.9)]"
              >
                {primaryCta.label}
                <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
              <Link href="/categories" className="inline-flex min-h-[44px] items-center justify-center text-sm font-bold text-slate-200 underline-offset-4 hover:underline">
                Sve kategorije
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
