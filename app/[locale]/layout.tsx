import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { isSupportedLocale, SUPPORTED_LOCALES } from "@/lib/i18n/config";
import { HtmlLangSync } from "@/components/i18n/html-lang-sync";

/**
 * Svi jezici su poznati unaprijed → stranice ispod se mogu statički keširati (ISR).
 * Namjerno BEZ `dynamicParams = false` (to bi se naslijedilo na [slug] stranice i dalo 404).
 */
export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) notFound();
  return (
    <>
      <HtmlLangSync lang={locale === "sr" ? "sr-Latn-ME" : locale} />
      {children}
    </>
  );
}
