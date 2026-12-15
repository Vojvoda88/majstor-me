"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { HERO_IMAGE } from "@/lib/homepage-data";
import { useUiLanguage } from "@/lib/i18n/ui-language";
import { t } from "@/lib/i18n/messages";
import { getDisplayName, getInternalCategory } from "@/lib/categories";

/** Najtraženije usluge — jedan dodir vodi u formular sa već izabranom uslugom. */
const QUICK_SERVICE_SLUGS = ["vodoinstalater", "elektricar", "klima-servis", "moler", "keramicar", "ciscenje"] as const;
const QUICK_SERVICES = QUICK_SERVICE_SLUGS.map((slug) => ({
  slug,
  category: getInternalCategory(slug),
  label: getDisplayName(slug) ?? slug,
})).filter((s): s is { slug: (typeof QUICK_SERVICE_SLUGS)[number]; category: string; label: string } => !!s.category);


export function Hero() {
  const locale = useUiLanguage();
  const { data: session, status } = useSession();
  const role = session?.user?.role;
  const isHandyman = status === "authenticated" && role === "HANDYMAN";
  const isUser = status === "authenticated" && role === "USER";
  const [handymanBadge, setHandymanBadge] = useState("80+");

  const formatHandymanBadge = (count: number | null | undefined): string => {
    if (!Number.isFinite(count) || (count ?? 0) <= 0) return "80+";
    const roundedDownToTen = Math.floor((count as number) / 10) * 10;
    return `${Math.max(10, roundedDownToTen)}+`;
  };

  const trustItems = [
    { title: handymanBadge, subtitle: t(locale, "home.hero.trustHandymenSub", "majstora i usluga") },
    {
      title: t(locale, "home.hero.trustRequestTitle", "Zatražite majstora"),
      subtitle: t(locale, "home.hero.trustRequestSub", "100% besplatno"),
    },
    {
      title: t(locale, "home.hero.trustPostTitle", "Objavi zahtjev"),
      subtitle: t(locale, "home.hero.trustPostSub", "za manje od minut"),
    },
  ];

  useEffect(() => {
    let cancelled = false;

    async function loadHandymanCount() {
      try {
        const res = await fetch("/api/stats/platform", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { handymanCount?: number | null };
        if (cancelled) return;
        setHandymanBadge(formatHandymanBadge(data.handymanCount));
      } catch {
        // Silent fallback na posljednju poznatu vrijednost.
      }
    }

    void loadHandymanCount();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      id="home-hero"
      className="relative flex min-h-[min(88dvh,690px)] w-full items-center justify-center overflow-hidden rounded-b-[1.1rem] px-4 pb-12 pt-[max(4.5rem,env(safe-area-inset-top)+3.25rem)] text-white sm:px-5 md:min-h-[760px] md:rounded-b-[1.5rem] md:pb-20 md:pt-28"
    >
      <Image
        src={HERO_IMAGE}
        alt={t(locale, "home.hero.imageAlt", "Majstor na poslu")}
        fill
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_35%] md:object-[center_25%]"
        priority
        sizes="100vw"
      />
      {/* Jači kontrast da hero tekst bude čitljiv na mobilnom. */}
      <div className="pointer-events-none absolute inset-0 bg-black/40 md:bg-black/20" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-brand-navy/96 via-brand-navy/84 to-brand-navy/92"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(245,158,11,0.12),transparent_55%)]"
        aria-hidden
      />
      <div className="pointer-events-auto relative z-10 w-full max-w-4xl text-center md:max-w-5xl">
        <h1 className="font-display mb-4 text-[1.72rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-[2rem] md:mb-5 md:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
          {isHandyman
            ? t(locale, "home.hero.handymanHeadline", "Tražite novi posao?")
            : t(locale, "home.hero.headline", "Treba vam majstor?")}
        </h1>
        <p className="mx-auto mb-6 max-w-2xl text-[15px] font-medium leading-relaxed text-slate-100/95 sm:text-base md:mb-8 md:text-lg md:leading-relaxed">
          {isHandyman
            ? t(
                locale,
                "home.hero.handymanSubline",
                "Pregledajte otvorene zahtjeve u vašim kategorijama i pošaljite ponudu."
              )
            : t(locale, "home.hero.subline", "Objavite zahtjev — majstor vas pozove.")}
        </p>

        <div
          className={`mx-auto mt-2 grid w-full max-w-xl gap-3 md:mt-4 ${
            isHandyman ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
          }`}
        >
          {isHandyman ? (
            <>
              <Link
                href="/dashboard/handyman"
                className="inline-flex h-14 min-h-[52px] w-full items-center justify-center rounded-2xl bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] px-6 text-base font-bold text-white shadow-lg shadow-blue-600/30 transition hover:brightness-105 active:scale-[0.98] sm:px-8"
              >
                {t(locale, "home.hero.availableJobsCta", "Dostupni poslovi")}
              </Link>
              <Link
                href="/dashboard/handyman/offers"
                className="inline-flex h-14 min-h-[52px] w-full items-center justify-center rounded-2xl border-2 border-amber-300/90 bg-gradient-to-br from-amber-500/25 to-amber-600/15 px-6 text-base font-bold text-amber-50 shadow-lg shadow-amber-900/25 ring-1 ring-amber-200/30 backdrop-blur-md transition hover:from-amber-500/35 hover:to-amber-600/25 hover:text-white active:scale-[0.98] sm:px-8"
              >
                {t(locale, "home.hero.myOffersCta", "Moje ponude")}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/request/create"
                className="inline-flex h-14 min-h-[52px] w-full items-center justify-center rounded-2xl bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] px-6 text-base font-bold text-white shadow-lg shadow-blue-600/30 transition hover:brightness-105 active:scale-[0.98] sm:px-8"
              >
                {t(locale, "home.hero.primaryCta", "Zatraži majstora")}
              </Link>
              {isUser ? (
                <Link
                  href="/dashboard/user"
                  className="inline-flex h-14 min-h-[52px] w-full items-center justify-center rounded-2xl border-2 border-amber-300/90 bg-gradient-to-br from-amber-500/25 to-amber-600/15 px-6 text-base font-bold text-amber-50 shadow-lg shadow-amber-900/25 ring-1 ring-amber-200/30 backdrop-blur-md transition hover:from-amber-500/35 hover:to-amber-600/25 hover:text-white active:scale-[0.98] sm:px-8"
                >
                  {t(locale, "home.hero.myRequestsCta", "Moji zahtjevi")}
                </Link>
              ) : (
                <Link
                  href="/register?type=majstor"
                  className="inline-flex h-14 min-h-[52px] w-full items-center justify-center rounded-2xl border-2 border-amber-300/90 bg-gradient-to-br from-amber-500/25 to-amber-600/15 px-6 text-base font-bold text-amber-50 shadow-lg shadow-amber-900/25 ring-1 ring-amber-200/30 backdrop-blur-md transition hover:from-amber-500/35 hover:to-amber-600/25 hover:text-white active:scale-[0.98] sm:px-8"
                >
                  {t(locale, "home.hero.handymanCta", "Nudite usluge? Registrujte se")}
                </Link>
              )}
            </>
          )}
        </div>

        {!isHandyman && QUICK_SERVICES.length > 0 ? (
          <div className="mx-auto mt-4 w-full max-w-xl">
            <p className="mb-2 text-xs font-semibold text-slate-100/90">
              {t(locale, "home.hero.quickPick", "Ili odmah izaberite uslugu:")}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {QUICK_SERVICES.map((q) => (
                <Link
                  key={q.slug}
                  href={`/request/create?category=${encodeURIComponent(q.category)}`}
                  className="inline-flex min-h-[40px] items-center rounded-full border border-white/40 bg-white/15 px-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/25 active:scale-[0.97]"
                >
                  {t(locale, `categoryNames.${q.slug}`, q.label)}
                </Link>
              ))}
              <Link
                href="/categories"
                className="inline-flex min-h-[40px] items-center rounded-full border border-white/25 px-3.5 text-sm font-semibold text-slate-100 underline-offset-2 hover:underline"
              >
                {t(locale, "home.hero.quickPickAll", "Sve usluge →")}
              </Link>
            </div>
          </div>
        ) : null}

        {status !== "authenticated" ? (
          <p className="mx-auto mt-3 text-sm text-slate-100/90">
            {t(locale, "home.hero.loginCta", "Imate profil?")}{" "}
            <Link href="/login" className="font-semibold text-white underline underline-offset-2 hover:text-blue-100">
              {t(locale, "common.buttons.login", "Prijavi se")}
            </Link>
          </p>
        ) : null}

        <ul className="mx-auto mt-5 flex max-w-xl flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[13px] font-semibold text-white/95">
          {trustItems.map((item) => (
            <li key={item.title} className="inline-flex items-center gap-1.5 drop-shadow">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] text-white" aria-hidden>
                ✓
              </span>
              {/^\d+\+$/.test(item.title) ? `${item.title} ${item.subtitle}` : item.subtitle}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
