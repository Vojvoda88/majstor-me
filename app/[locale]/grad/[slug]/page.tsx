import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CITY_SLUGS, cityLocative } from "@/lib/slugs";
import { getPublicHandymenList } from "@/lib/handymen-listing";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";

export const revalidate = 3600;
import { HOMEPAGE_CITIES } from "@/lib/homepage-data";
import { buildPublicListingPageJsonLd } from "@/lib/json-ld";
import { gradMetaDescription, gradMetaTitle } from "@/lib/seo-landing-copy";
import { getSiteUrl } from "@/lib/site-url";
import { GradPageContent } from "./grad-page-content";
import { faqPageJsonLd } from "@/lib/json-ld";
import { getCityFaqItems } from "@/lib/listing-faq";
import { buildAlternates, getLocaleFromHeaderValue, localizedPath } from "@/lib/i18n/seo";

/** Prazna lista = stranica se renderuje pri prvom posjetu i zatim kešira (ISR), umjesto na svaki zahtjev. */
export function generateStaticParams() {
  return [];
}


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const locale = getLocaleFromHeaderValue((await params).locale);
  const { slug } = await params;
  const name = CITY_SLUGS[slug];
  if (!name) notFound();
  const nameLocative = cityLocative(name);
  const base = getSiteUrl();
  const title = gradMetaTitle(nameLocative);
  const description = gradMetaDescription(nameLocative, name);

  const twTitle = `${title} | BrziMajstor.ME`;
  return {
    title,
    description,
    alternates: buildAlternates(base, `/grad/${slug}`, locale),
    openGraph: {
      title: twTitle,
      description,
      url: `${base.replace(/\/$/, "")}${localizedPath(`/grad/${slug}`, locale)}`,
      siteName: "BrziMajstor.ME",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: twTitle,
      description,
    },
  };
}

export default async function GradPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const name = CITY_SLUGS[slug];
  if (!name) notFound();

  const cityImage = HOMEPAGE_CITIES.find((c) => c.slug === slug)?.image;

  let openRequestCount: number | undefined;
  try {
    const { prisma } = await import("@/lib/db");
    const n = await prisma.request.count({
      where: {
        city: name,
        status: "OPEN",
        deletedAt: null,
        adminStatus: { notIn: ["SPAM", "DELETED"] },
      },
    });
    openRequestCount = n;
  } catch {
    openRequestCount = undefined;
  }

  let initialListing = null as Awaited<ReturnType<typeof getPublicHandymenList>> | null;
  try {
    initialListing = await getPublicHandymenList({
      city: name,
      sortBy: "rating",
      page: 1,
      limit: DEFAULT_PAGE_SIZE,
    });
  } catch {
    initialListing = null;
  }

  const base = getSiteUrl().replace(/\/$/, "");
  const nameLocative = cityLocative(name);
  const canonical = `${base}/grad/${slug}`;
  const pageDescription = gradMetaDescription(nameLocative, name);
  const faqItems = getCityFaqItems(name);
  const gradJsonLd = buildPublicListingPageJsonLd({
    canonicalUrl: canonical,
    pageTitle: gradMetaTitle(nameLocative),
    description: pageDescription,
    breadcrumbs: [
      { name: "Početna", itemUrl: base },
      { name: name, itemUrl: canonical },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(gradJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd(faqItems)) }} />
      <GradPageContent
        cityName={name}
        slug={slug}
        cityImage={cityImage}
        initialListing={initialListing}
        openRequestCount={openRequestCount}
        faqItems={faqItems}
      />
    </>
  );
}
