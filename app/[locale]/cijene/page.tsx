import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PRICE_GUIDES, PRICE_GUIDE_UPDATED, formatEur } from "@/lib/price-guide";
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
  return {
    title: `Cijene radova u Crnoj Gori ${year} — kalkulator`,
    description:
      "Koliko košta renoviranje kupatila, krečenje, pločice, klima, PVC prozori i drugi radovi u Crnoj Gori? Okvirne cijene, kalkulator i besplatne ponude majstora.",
    alternates: buildAlternates(getSiteUrl(), "/cijene", locale),
  };
}

export default function PriceGuidesHubPage() {
  return (
    <div className="min-h-screen bg-brand-page pb-16 pt-16 md:pb-10 md:pt-20">
      <PublicHeader />
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <nav className="mb-6 text-sm text-slate-500">
          <Link href="/" className="hover:text-slate-700">
            Početna
          </Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-800">Cijene radova</span>
        </nav>
        <h1 className="font-display text-2xl font-black tracking-tight text-slate-950 sm:text-4xl">
          Koliko košta? Cijene radova u Crnoj Gori
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-700">
          Okvirne cijene najčešćih radova u stanu i kući, sa kalkulatorom. Kad znate okvirnu cijenu, lakše procijenite
          ponude — a tačnu cijenu dobijate besplatno od majstora preko BrziMajstor.ME.
        </p>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {PRICE_GUIDES.map((g) => (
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
          Cijene su okvirne procjene (ažurirano: {PRICE_GUIDE_UPDATED}). Konačnu cijenu određuje izvođač nakon uvida u posao.
        </p>
      </div>
      <PublicFooter />
    </div>
  );
}
