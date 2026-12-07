import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { ProblemiRequestCta } from "@/components/public/ProblemiRequestCta";
import { PriceCalculator } from "@/components/price-guide/price-calculator";
import { getCategoryBySlug } from "@/lib/categories";
import { PRICE_GUIDES, PRICE_GUIDE_UPDATED, formatEur, getPriceGuide } from "@/lib/price-guide";
import { getSiteUrl } from "@/lib/site-url";
import { buildAlternates, localizedPath } from "@/lib/i18n/seo";

export function generateStaticParams() {
  return PRICE_GUIDES.map((g) => ({ slug: g.slug }));
}

export const revalidate = 86400;

function yearLabel() {
  return new Date().getFullYear();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const guide = getPriceGuide(slug);
  if (!guide) return { title: { absolute: "BrziMajstor.ME" } };
  const base = getSiteUrl();
  const path = `/cijene/${slug}`;
  const title = `${guide.name} — cijena u Crnoj Gori ${yearLabel()}`;
  const description = `${guide.name}: okvirno ${formatEur(guide.headline.min)} – ${formatEur(
    guide.headline.max
  )} (${guide.headline.text}). Kalkulator cijene i besplatne ponude majstora u Crnoj Gori.`;
  return {
    title,
    description,
    alternates: buildAlternates(base, path, locale),
    openGraph: {
      title: `${title} | BrziMajstor.ME`,
      description,
      url: `${base.replace(/\/$/, "")}${localizedPath(path, locale)}`,
      siteName: "BrziMajstor.ME",
      type: "article",
    },
  };
}

export default async function PriceGuidePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const guide = getPriceGuide(slug);
  if (!guide) notFound();

  const cat = getCategoryBySlug(guide.categorySlug);
  const createUrl = cat
    ? `/request/create?category=${encodeURIComponent(cat.internalCategory)}`
    : "/request/create";
  const related = PRICE_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 8);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="min-h-screen bg-brand-page pb-16 pt-16 md:pb-10 md:pt-20">
      {guide.faqs.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
      <PublicHeader />
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <nav className="mb-6 text-sm text-slate-500">
          <Link href="/" className="hover:text-slate-700">
            Početna
          </Link>
          <span className="mx-2">/</span>
          <Link href="/cijene" className="hover:text-slate-700">
            Cijene radova
          </Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-800">{guide.name}</span>
        </nav>

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Cijene radova · Crna Gora</p>
        <h1 className="mt-2 font-display text-2xl font-black tracking-tight text-slate-950 sm:text-4xl">
          {guide.name} — cijena {yearLabel()}.
        </h1>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Okvirno</p>
          <p className="mt-1 font-display text-3xl font-black text-slate-950">
            {formatEur(guide.headline.min)} – {formatEur(guide.headline.max)}
          </p>
          <p className="mt-1 text-sm text-slate-600">{guide.headline.text}</p>
        </div>

        <p className="mt-6 text-base leading-relaxed text-slate-700 sm:text-[1.05rem]">{guide.intro}</p>

        <h2 className="mt-10 text-lg font-bold text-slate-900">Kalkulator — izračunajte okvirnu cijenu</h2>
        <p className="mt-1 mb-4 text-sm text-slate-600">
          Unesite količine za radove koji vam trebaju. Stavke sa nulom se ne računaju.
        </p>
        <PriceCalculator items={guide.items} />

        <div className="mt-10 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Hoćete tačnu cijenu za vaš posao?</h2>
          <p className="mt-2 text-sm text-slate-600">
            Opišite posao jednom — majstori{cat ? ` (${cat.displayName.toLowerCase()})` : ""} kojima odgovara javljaju se sa
            ponudom. Besplatno za vas, bez obaveze.
          </p>
          <ProblemiRequestCta createUrl={createUrl} />
        </div>

        {guide.factors.length > 0 && (
          <section className="mt-10">
            <h2 className="text-lg font-bold text-slate-900">Šta utiče na cijenu</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700">
              {guide.factors.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </section>
        )}

        {guide.faqs.length > 0 && (
          <section className="mt-10 space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Često postavljana pitanja</h2>
            {guide.faqs.map((f) => (
              <div key={f.q}>
                <h3 className="font-semibold text-slate-800">{f.q}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{f.a}</p>
              </div>
            ))}
          </section>
        )}

        {cat && (
          <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Majstori</h2>
            <p className="mt-2 text-sm text-slate-600">
              Pogledajte majstore:{" "}
              <Link href={`/category/${cat.slug}`} className="font-semibold text-blue-700 underline-offset-2 hover:underline">
                {cat.displayName} — cijela Crna Gora
              </Link>
            </p>
          </section>
        )}

        <section className="mt-10">
          <h2 className="text-lg font-bold text-slate-900">Cijene drugih radova</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {related.map((g) => (
              <li key={g.slug}>
                <Link href={`/cijene/${g.slug}`} className="text-blue-700 underline-offset-2 hover:underline">
                  {g.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-10 text-xs leading-relaxed text-slate-500">
          Cijene su okvirne procjene za tržište Crne Gore (ažurirano: {PRICE_GUIDE_UPDATED}) i služe samo kao orijentir.
          Konačnu cijenu određuje izvođač nakon uvida u posao; na primorju i u sezoni cijene su često više.
        </p>
      </div>
      <PublicFooter />
    </div>
  );
}
