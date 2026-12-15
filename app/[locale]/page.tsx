import type { Metadata } from "next";
import nextDynamic from "next/dynamic";
import { getSiteUrl } from "@/lib/site-url";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Hero } from "@/components/home-page/Hero";
import { WhyMajstorSection } from "@/components/home-page/WhyMajstorSection";
import { FeaturedHandymenSection } from "@/components/home-page/FeaturedHandymenSection";
import { getPublicHandymenList } from "@/lib/handymen-listing";
import { HowItWorksForUsers, HowItWorksForHandymen } from "@/components/home-page/HowItWorks";
import { SeoLandingLinks } from "@/components/home-page/SeoLandingLinks";
import { HOMEPAGE_CITIES } from "@/lib/homepage-data";
import { ACTIVE_PUBLIC_CATEGORY_COUNT } from "@/lib/categories";
import { buildHomeJsonLdGraph } from "@/lib/json-ld";
import { FAQ_ITEMS } from "@/lib/faq-data";
import {
  SEO_HOME_DESCRIPTION,
  SEO_HOME_TITLE,
  SEO_OG_IMAGE,
  SEO_OG_IMAGE_PATH,
} from "@/lib/seo-brand";
import { buildAlternates, getLocaleFromHeaderValue, localizedPath } from "@/lib/i18n/seo";
import { getHandymanStartBonusCredits } from "@/lib/handyman-start-bonus";
import { isCreditsRequired } from "@/lib/credits";

const siteUrl = getSiteUrl();

/** Naslov koristi template iz root layout-a: „… | BrziMajstor.ME“ (ovdje samo segment prije |) */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = getLocaleFromHeaderValue((await params).locale);
  return {
    title: SEO_HOME_TITLE,
    description: SEO_HOME_DESCRIPTION,
    alternates: buildAlternates(siteUrl, "/", locale),
    openGraph: {
      title: `${SEO_HOME_TITLE} | BrziMajstor.ME`,
      description: SEO_HOME_DESCRIPTION,
      url: `${siteUrl.replace(/\/$/, "")}${localizedPath("/", locale)}`,
      images: [SEO_OG_IMAGE],
    },
    twitter: {
      title: `${SEO_HOME_TITLE} | BrziMajstor.ME`,
      description: SEO_HOME_DESCRIPTION,
      images: [SEO_OG_IMAGE_PATH],
    },
  };
}

export const revalidate = 300;

const FAQ = nextDynamic(
  () => import("@/components/home-page/FAQ").then((m) => m.FAQ),
  { loading: () => <div className="min-h-[220px] animate-pulse rounded-2xl bg-slate-100 md:min-h-[280px]" /> }
);

/** Koliko aktivnih majstora ima svaka usluga — za redoslijed u radnom nalogu. */
async function getServiceCounts(): Promise<Record<string, number>> {
  try {
    const { prisma } = await import("@/lib/db");
    const rows = await prisma.category.findMany({
      where: { active: true },
      select: { name: true, _count: { select: { workerCategories: { where: { worker: { workerStatus: "ACTIVE" } } } } } },
    });
    return Object.fromEntries(rows.map((r) => [r.name, r._count.workerCategories]));
  } catch {
    return {};
  }
}

/** Isti broj majstora kao na vrhu strane (svi aktivni u javnom katalogu). */
async function getHandymanTotal(fallback: number): Promise<number> {
  try {
    const { prisma } = await import("@/lib/db");
    const { prismaWhereUserActiveHandymanForPublicCatalog } = await import("@/lib/handyman-truth");
    return await prisma.user.count({ where: prismaWhereUserActiveHandymanForPublicCatalog() });
  } catch {
    return fallback;
  }
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const startBonusCredits = await getHandymanStartBonusCredits();
  const featuredPage = await getPublicHandymenList({
    sortBy: "homepage",
    page: 1,
    limit: 6,
    category: null,
    city: null,
  });
  const serviceCounts = await getServiceCounts();
  const handymanTotal = await getHandymanTotal(featuredPage.total);
  const structuredData = buildHomeJsonLdGraph(FAQ_ITEMS);
  return (
    <main className="relative isolate min-h-screen overflow-x-clip pb-8 md:pb-16 before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(ellipse_90%_60%_at_50%_-10%,rgba(29,78,216,0.06),transparent_55%)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <PublicHeader />
      <Hero serviceCounts={serviceCounts} />
      <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-5 md:px-6 md:pb-16">
        <HowItWorksForUsers />
        <HowItWorksForHandymen startBonusCredits={startBonusCredits} contactsFree={!isCreditsRequired()} />
        <FeaturedHandymenSection initialItems={featuredPage.items} total={featuredPage.total} allCount={handymanTotal} pageSize={6} />
        <WhyMajstorSection
          handymenCount={handymanTotal}
          categoriesCount={ACTIVE_PUBLIC_CATEGORY_COUNT}
          citiesCount={HOMEPAGE_CITIES.length}
        />
        <FAQ />
        <SeoLandingLinks />
      </div>
      <PublicFooter />
    </main>
  );
}
