"use client";

import Link from "next/link";
import { FileText, BellRing, PhoneCall, ArrowRight, Wrench } from "lucide-react";
import { useUiLanguage } from "@/lib/i18n/ui-language";
import { t } from "@/lib/i18n/messages";
import { formatHandymanStartBonusCredits } from "@/lib/handyman-start-bonus";
import { usePublicCta } from "@/hooks/use-public-cta";

/** Tri koraka za kupca — kratko, da stane na jedan ekran telefona. */
const USER_STEPS = [
  {
    icon: FileText,
    titleKey: "home.howUsers.step1Title",
    title: "Opišite posao",
    descKey: "home.howUsers.step1Desc",
    desc: "Za minut, bez registracije. Besplatno.",
  },
  {
    icon: BellRing,
    titleKey: "home.howUsers.step2Title",
    title: "Majstori dobiju obavještenje",
    descKey: "home.howUsers.step2Desc",
    desc: "Šaljemo vaš zahtjev majstorima za tu vrstu posla.",
  },
  {
    icon: PhoneCall,
    titleKey: "home.howUsers.step3Title",
    title: "Majstor vas pozove",
    descKey: "home.howUsers.step3Desc",
    desc: "Dogovarate se direktno — bez posrednika i provizije.",
  },
] as const;

export function HowItWorksForUsers() {
  const locale = useUiLanguage();
  const { primaryCta } = usePublicCta();
  return (
    <section id="kako-radi" className="scroll-mt-24 py-8 md:py-12">
      <div className="text-center">
        <h2 className="font-display text-[1.5rem] font-bold tracking-tight text-slate-900 sm:text-3xl">
          {t(locale, "home.howUsers.titleShort", "Kako radi")}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-[15px] leading-relaxed text-slate-600">
          {t(locale, "home.howUsers.subtitleShort", "Jedan zahtjev umjesto zvanja redom.")}
        </p>
      </div>

      <ol className="mx-auto mt-6 grid max-w-5xl gap-3 md:mt-8 md:grid-cols-3 md:gap-4">
        {USER_STEPS.map((s, i) => (
          <li
            key={s.titleKey}
            className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_8px_24px_-20px_rgba(15,23,42,0.4)] md:flex-col md:gap-3 md:p-5"
          >
            <span className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <s.icon className="h-5 w-5" strokeWidth={2.2} aria-hidden />
              <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white ring-2 ring-white">
                {i + 1}
              </span>
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[16px] font-bold leading-snug text-slate-900 md:text-[17px]">
                {t(locale, s.titleKey, s.title)}
              </h3>
              <p className="mt-0.5 text-sm leading-relaxed text-slate-600">{t(locale, s.descKey, s.desc)}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6 hidden justify-center md:flex">
        <Link
          href={primaryCta.href}
          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-blue-600 px-8 text-base font-bold text-white shadow-[0_14px_32px_-14px_rgba(37,99,235,0.6)] transition hover:bg-blue-700 active:scale-[0.99]"
        >
          {primaryCta.label}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}

/** Kratak pojas za majstore — kupcu ne smeta, majstor ga lako nađe. */
export function HowItWorksForHandymen({
  startBonusCredits,
  contactsFree = false,
}: {
  startBonusCredits: number;
  /** Krediti isključeni (CREDITS_REQUIRED=false) — bez priče o kreditima. */
  contactsFree?: boolean;
}) {
  const locale = useUiLanguage();
  const startBonusLabel = formatHandymanStartBonusCredits(startBonusCredits);
  const { registerCta } = usePublicCta();
  return (
    <section id="kako-radi-majstore" className="scroll-mt-24 py-6 md:py-10">
      <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5 sm:flex-row sm:items-center sm:justify-between md:p-6">
        <div className="flex items-start gap-3.5">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-900">
            <Wrench className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 md:text-xl">
              {t(locale, "home.howHandymen.bannerTitle", "Vi ste majstor?")}
            </h2>
            <p className="mt-0.5 text-sm leading-relaxed text-slate-700">
              {contactsFree
                ? t(
                    locale,
                    "home.howHandymen.bannerFree",
                    "Dobijajte poslove na telefon. Registracija i kontakt kupca su trenutno besplatni."
                  )
                : t(
                    locale,
                    "home.howHandymen.creditNote",
                    `Nakon odobrenja profila dobijate ${startBonusLabel} start kredita.`
                  )}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          {registerCta ? (
            <Link
              href={registerCta.href}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              {registerCta.label}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ) : null}
          <Link
            href={contactsFree ? "/kako-radi-majstori" : "/kako-radi-majstori#krediti"}
            className="text-center text-sm font-semibold text-slate-700 underline-offset-2 hover:underline"
          >
            {contactsFree
              ? t(locale, "home.howHandymen.detailsCta", "Detaljno za majstore")
              : t(locale, "home.howHandymen.creditsCta", "Kako rade krediti?")}
          </Link>
        </div>
      </div>
    </section>
  );
}

/** @deprecated Koristi HowItWorksForUsers + HowItWorksForHandymen na početnoj. */
export function HowItWorks({ startBonusCredits }: { startBonusCredits: number }) {
  return (
    <>
      <HowItWorksForUsers />
      <HowItWorksForHandymen startBonusCredits={startBonusCredits} />
    </>
  );
}
