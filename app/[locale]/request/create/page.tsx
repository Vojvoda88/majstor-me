import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { CreateRequestForm } from "@/components/forms/create-request-form";
import { PremiumMobileHeader } from "@/components/layout/PremiumMobileHeader";
import { GuestRequestReturnCard } from "@/components/request/guest-request-return-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { parseRequestCreateSearchParams } from "@/lib/request-create-query";
import { SEO_REQUEST_CREATE_DESCRIPTION } from "@/lib/seo-brand";
import { getSiteUrl } from "@/lib/site-url";
import { auth } from "@/lib/auth";
import { LOCALE_HEADER, normalizeLocale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/messages";
import { buildAlternates, getLocaleFromHeaderValue, localizedPath } from "@/lib/i18n/seo";

const baseUrl = getSiteUrl();

export async function generateMetadata(): Promise<Metadata> {
  const locale = getLocaleFromHeaderValue(headers().get(LOCALE_HEADER));
  return {
    title: "Zatraži majstora",
    description: SEO_REQUEST_CREATE_DESCRIPTION,
    alternates: buildAlternates(baseUrl, "/request/create", locale),
    openGraph: {
      title: "Zatraži majstora | BrziMajstor.ME",
      description: SEO_REQUEST_CREATE_DESCRIPTION,
      url: `${baseUrl.replace(/\/$/, "")}${localizedPath("/request/create", locale)}`,
      siteName: "BrziMajstor.ME",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "Zatraži majstora | BrziMajstor.ME",
      description: SEO_REQUEST_CREATE_DESCRIPTION,
    },
  };
}

export const dynamic = "force-dynamic";

/**
 * Next 15: `searchParams` je Promise; Next 14: običan objekat.
 * Oba slučaja: `await Promise.resolve(searchParams)` + normalizacija string | string[].
 */
export default async function CreateRequestPage(props: {
  searchParams?: Promise<Record<string, string | string[] | undefined>> | Record<string, string | string[] | undefined>;
}) {
  const locale = normalizeLocale(headers().get(LOCALE_HEADER));
  const session = await auth();
  let initialCategory: string | undefined;
  let initialCity: string | undefined;

  try {
    const raw = await Promise.resolve(props.searchParams ?? {});
    const parsed = parseRequestCreateSearchParams(raw);
    initialCategory = parsed.initialCategory;
    initialCity = parsed.initialCity;
  } catch (e) {
    console.error("[RequestCreateSSR] parse_failed", e);
  }

  return (
    <div className="min-h-screen bg-brand-page pb-[max(7rem,calc(env(safe-area-inset-bottom,0px)+5.5rem))] pt-[calc(3.75rem+env(safe-area-inset-top,0px))] sm:pt-[calc(4rem+env(safe-area-inset-top,0px))] md:pb-10 md:pt-20">
      <PremiumMobileHeader />
      <div className="mx-auto max-w-[430px] px-4 py-6 md:max-w-2xl md:py-10">
        <Breadcrumbs
          items={[
            { label: t(locale, "navigation.home", "Početna"), href: "/" },
            { label: t(locale, "request.create.heading", "Novi zahtjev") },
          ]}
        />

        <header className="mb-6 md:mb-8">
          <h1 className="font-display text-2xl font-bold tracking-tight text-brand-navy md:text-3xl">
            {t(locale, "request.create.heading", "Zatraži majstora")}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600 md:text-base">
            {t(locale, "request.create.subheading", "Besplatno za vas. Opišite posao što jasnije — jedan zahtjev umjesto više poziva.")}
          </p>
        </header>
        {!session?.user?.id && (
          <div className="mb-5 flex flex-col gap-3">
            <ul className="flex flex-wrap gap-2" aria-label="Prednosti">
              {["noAccountChip1", "noAccountChip2", "noAccountChip3"].map((key, i) => (
                <li
                  key={key}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[13px] font-semibold text-emerald-800"
                >
                  <span aria-hidden>✓</span>
                  {t(locale, `request.create.${key}`, ["Bez registracije", "Besplatno", "Javljaju se majstori za vaš posao"][i])}
                </li>
              ))}
            </ul>
            <p className="text-sm text-slate-600">
              {t(locale, "request.create.haveAccount", "Imate nalog?")}{" "}
              <Link href="/login?callbackUrl=%2Frequest%2Fcreate" className="font-semibold text-[#2563EB] underline-offset-2 hover:underline">
                {t(locale, "request.create.loginLink", "Prijavite se")}
              </Link>
            </p>
          </div>
        )}
        {!session?.user?.id && <GuestRequestReturnCard />}

        <Suspense
          fallback={
            <div
              className="w-full animate-pulse overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white p-8 shadow-marketplace"
              aria-hidden
            >
              <div className="mb-4 h-6 w-48 rounded bg-slate-200" />
              <div className="h-32 rounded-lg bg-slate-100" />
            </div>
          }
        >
          <CreateRequestForm initialCategory={initialCategory} initialCity={initialCity} />
        </Suspense>
      </div>
    </div>
  );
}
