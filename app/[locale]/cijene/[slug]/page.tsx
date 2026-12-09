import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { ProblemiRequestCta } from "@/components/public/ProblemiRequestCta";
import { PriceCalculator } from "@/components/price-guide/price-calculator";
import { getCategoryBySlug } from "@/lib/categories";
import { PRICE_GUIDES, formatEur, getPriceGuide } from "@/lib/price-guide";
import { getPriceGuideCopy, localizePriceGuide, unitLabel } from "@/lib/price-guide-i18n";
import { normalizeLocale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/messages";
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
  const raw = getPriceGuide(slug);
  if (!raw) return { title: { absolute: "BrziMajstor.ME" } };
  const loc = normalizeLocale(locale);
  const guide = localizePriceGuide(raw, loc);
  const copy = getPriceGuideCopy(loc);
  const base = getSiteUrl();
  const path = `/cijene/${slug}`;
  const title = copy.guideMetaTitle(guide.name, yearLabel());
  const description = copy.guideMetaDescription(
    guide.name,
    `${formatEur(guide.headline.min)} – ${formatEur(guide.headline.max)}`,
    guide.headline.text
  );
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
  const { slug, locale: rawLocale } = await params;
  const raw = getPriceGuide(slug);
  if (!raw) notFound();
  const locale = normalizeLocale(rawLocale);
  const copy = getPriceGuideCopy(locale);
  const guide = localizePriceGuide(raw, locale);

  const cat = getCategoryBySlug(guide.categorySlug);
  const createUrl = cat
    ? `/request/create?category=${encodeURIComponent(cat.internalCategory)}`
    : "/request/create";
  const related = PRICE_GUIDES.filter((g) => g.slug !== guide.slug)
    .slice(0, 8)
    .map((g) => localizePriceGuide(g, locale));
  const catName = cat ? t(locale, `categoryNames.${cat.slug}`, cat.displayName) : null;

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
            {copy.home}
          </Link>
          <span className="mx-2">/</span>
          <Link href="/cijene" className="hover:text-slate-700">
            {copy.prices}
          </Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-800">{guide.name}</span>
        </nav>

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">{copy.eyebrow}</p>
        <h1 className="mt-2 font-display text-2xl font-black tracking-tight text-slate-950 sm:text-4xl">
          {copy.guideTitle(guide.name, yearLabel())}
        </h1>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">{copy.approx}</p>
          <p className="mt-1 font-display text-3xl font-black text-slate-950">
            {formatEur(guide.headline.min)} – {formatEur(guide.headline.max)}
          </p>
          <p className="mt-1 text-sm text-slate-600">{guide.headline.text}</p>
        </div>

        <p className="mt-6 text-base leading-relaxed text-slate-700 sm:text-[1.05rem]">{guide.intro}</p>

        <h2 className="mt-10 text-lg font-bold text-slate-900">{copy.calcTitle}</h2>
        <p className="mt-1 mb-4 text-sm text-slate-600">
          {copy.calcHint}
        </p>
        <PriceCalculator
          items={guide.items.map((i) => ({ ...i, unitLabel: unitLabel(i.unit, locale) }))}
          labels={{
            laborOnly: copy.laborOnly,
            quantity: copy.quantity,
            estimate: copy.estimate,
            enterQuantities: copy.enterQuantities,
            estimateNote: copy.estimateNote,
          }}
        />

        <div className="mt-10 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">{copy.ctaTitle}</h2>
          <p className="mt-2 text-sm text-slate-600">
            {copy.ctaText(catName)}
          </p>
          <ProblemiRequestCta createUrl={createUrl} />
        </div>

        {guide.factors.length > 0 && (
          <section className="mt-10">
            <h2 className="text-lg font-bold text-slate-900">{copy.factorsTitle}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700">
              {guide.factors.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </section>
        )}

        {guide.faqs.length > 0 && (
          <section className="mt-10 space-y-5">
            <h2 className="text-lg font-bold text-slate-900">{copy.faqTitle}</h2>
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
            <h2 className="text-lg font-bold text-slate-900">{copy.handymenTitle}</h2>
            <p className="mt-2 text-sm text-slate-600">
              {copy.handymenSee}{" "}
              <Link href={`/category/${cat.slug}`} className="font-semibold text-blue-700 underline-offset-2 hover:underline">
                {copy.handymenAll(catName ?? cat.displayName)}
              </Link>
            </p>
          </section>
        )}

        <section className="mt-10">
          <h2 className="text-lg font-bold text-slate-900">{copy.otherPrices}</h2>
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
          {copy.guideDisclaimer(copy.updated)}
        </p>
      </div>
      <PublicFooter />
    </div>
  );
}
