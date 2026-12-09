import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PRICE_GUIDES, formatEur } from "@/lib/price-guide";
import { getPriceGuideCopy, localizePriceGuide } from "@/lib/price-guide-i18n";
import { normalizeLocale } from "@/lib/i18n/config";
import { getSiteUrl } from "@/lib/site-url";
import { buildAlternates } from "@/lib/i18n/seo";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const year = new Date().getFullYear();
  const copy = getPriceGuideCopy(normalizeLocale(locale));
  return {
    title: copy.hubMetaTitle(year),
    description: copy.hubMetaDescription,
    alternates: buildAlternates(getSiteUrl(), "/cijene", locale),
  };
}

export default async function PriceGuidesHubPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = normalizeLocale((await params).locale);
  const copy = getPriceGuideCopy(locale);
  const guides = PRICE_GUIDES.map((g) => localizePriceGuide(g, locale));
  return (
    <div className="min-h-screen bg-brand-page pb-16 pt-16 md:pb-10 md:pt-20">
      <PublicHeader />
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <nav className="mb-6 text-sm text-slate-500">
          <Link href="/" className="hover:text-slate-700">
            {copy.home}
          </Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-800">{copy.prices}</span>
        </nav>
        <h1 className="font-display text-2xl font-black tracking-tight text-slate-950 sm:text-4xl">
          {copy.hubTitle}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-700">
          {copy.hubIntro}
        </p>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {guides.map((g) => (
            <li key={g.slug}>
              <Link
                href={`/cijene/${g.slug}`}
                className="block h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
              >
                <p className="font-semibold text-slate-900">{g.name}</p>
                <p className="mt-1 font-display text-xl font-black text-blue-700">
                  {formatEur(g.headline.min)} – {formatEur(g.headline.max)}
                </p>
                <p className="mt-1 text-sm text-slate-500">{g.headline.text}</p>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-xs leading-relaxed text-slate-500">
          {copy.hubDisclaimer(copy.updated)}
        </p>
      </div>
      <PublicFooter />
    </div>
  );
}
