"use client";

import Link from "next/link";
import { ClipboardPen, BellRing, PhoneCall, ArrowRight, Check, MapPin, Zap } from "lucide-react";
import { useUiLanguage } from "@/lib/i18n/ui-language";
import { t } from "@/lib/i18n/messages";
import { formatHandymanStartBonusCredits } from "@/lib/handyman-start-bonus";
import { usePublicCta } from "@/hooks/use-public-cta";
import { Reveal } from "./reveal";

const USER_STEPS = [
  {
    icon: ClipboardPen,
    titleKey: "home.howUsers.step1Title",
    title: "Opišite posao",
    descKey: "home.howUsers.step1Desc",
    desc: "Izaberete uslugu, grad i u par riječi napišete šta treba. Bez registracije, za minut.",
  },
  {
    icon: BellRing,
    titleKey: "home.howUsers.step2Title",
    title: "Majstori dobiju obavještenje",
    descKey: "home.howUsers.step2Desc",
    desc: "Vaš zahtjev odmah stiže na telefon majstorima za tu vrstu posla.",
  },
  {
    icon: PhoneCall,
    titleKey: "home.howUsers.step3Title",
    title: "Majstor vas pozove",
    descKey: "home.howUsers.step3Desc",
    desc: "Dogovarate se direktno — cijena, termin, detalji. Bez posrednika i provizije.",
  },
] as const;

/** „Kako radi“ — tamni nacrt, krupni brojevi, animirana linija između koraka. */
export function HowItWorksForUsers() {
  const locale = useUiLanguage();
  const { primaryCta } = usePublicCta();
  return (
    <section id="kako-radi" className="full-bleed bg-blueprint relative scroll-mt-24 overflow-hidden py-14 text-white md:py-24">
      <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-5 md:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-amber-300">
            <Zap className="h-3.5 w-3.5" aria-hidden />
            {t(locale, "home.howUsers.eyebrow3", "3 koraka")}
          </p>
          <h2 className="mt-4 font-display text-[2rem] font-bold leading-[1.1] tracking-tight sm:text-5xl">
            {t(locale, "home.howUsers.titleA", "Majstor bez")}{" "}
            <span className="text-gradient-amber">{t(locale, "home.howUsers.titleB", "zvanja redom")}</span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-300 sm:text-lg">
            {t(locale, "home.howUsers.subtitleNew", "Pošaljete jedan zahtjev — a majstori kojima posao odgovara javljaju se vama.")}
          </p>
        </Reveal>

        <div className="relative mt-10 md:mt-14">
          {/* animirana isprekidana linija između koraka (računar) */}
          <svg className="pointer-events-none absolute left-[16%] right-[16%] top-[42px] hidden h-2 w-[68%] md:block" aria-hidden>
            <line x1="0" y1="4" x2="100%" y2="4" stroke="#f59e0b" strokeOpacity="0.55" strokeWidth="2" className="animate-dash" />
          </svg>
          {/* vertikalna linija (telefon) */}
          <div className="pointer-events-none absolute bottom-10 left-[35px] top-10 w-px bg-gradient-to-b from-amber-400/60 via-amber-400/25 to-transparent md:hidden" aria-hidden />

          <ol className="relative grid gap-4 md:grid-cols-3 md:gap-6">
            {USER_STEPS.map((s, i) => (
              <Reveal as="li" key={s.titleKey} delay={i * 140}>
                <div className="group relative flex gap-4 md:flex-col md:items-center md:text-center">
                  <div className="relative z-[1] shrink-0">
                    <span className="relative inline-flex h-[72px] w-[72px] items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 text-brand-navy shadow-[0_18px_40px_-14px_rgba(245,158,11,0.7)] ring-4 ring-[#0a1628] transition duration-300 group-hover:-translate-y-1 md:h-[84px] md:w-[84px]">
                      <s.icon className="h-8 w-8 md:h-9 md:w-9" strokeWidth={2} aria-hidden />
                      <span className="absolute -bottom-2 -right-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white font-display text-sm font-extrabold text-brand-navy shadow-md">
                        {i + 1}
                      </span>
                    </span>
                  </div>
                  <div className="glass-dark min-w-0 flex-1 rounded-2xl p-4 md:mt-2 md:w-full md:p-6">
                    <h3 className="font-display text-lg font-bold leading-snug text-white md:text-xl">
                      {t(locale, s.titleKey, s.title)}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300 md:text-[15px]">{t(locale, s.descKey, s.desc)}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal delay={200} className="mt-10 flex flex-col items-center gap-3 md:mt-14">
          <Link
            href={primaryCta.href}
            className="btn-shine inline-flex min-h-[56px] w-full max-w-sm items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 px-8 text-base font-extrabold text-brand-navy shadow-[0_20px_44px_-16px_rgba(245,158,11,0.75)] transition hover:brightness-105 active:scale-[0.99]"
          >
            {primaryCta.label}
            <ArrowRight className="h-5 w-5" aria-hidden />
          </Link>
          <Link href="/kako-radi-korisnici" className="text-sm font-semibold text-slate-300 underline-offset-4 hover:text-white hover:underline">
            {t(locale, "home.howUsers.detailsCta", "Detaljno za korisnike")}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/** Za majstore — žuta gradilišna traka + animirano „obavještenje o poslu“. */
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
  const perks = contactsFree
    ? [
        t(locale, "home.howHandymen.perk1", "Registracija besplatna, bez pretplate"),
        t(locale, "home.howHandymen.perk2", "Poslovi stižu na telefon čim ih kupac pošalje"),
        t(locale, "home.howHandymen.perk3", "Kontakt kupca trenutno besplatan — vi birate poslove"),
      ]
    : [
        t(locale, "home.howHandymen.perk1", "Registracija besplatna, bez pretplate"),
        t(locale, "home.howHandymen.perk2", "Poslovi stižu na telefon čim ih kupac pošalje"),
        t(locale, "home.howHandymen.creditNote", `Nakon odobrenja profila dobijate ${startBonusLabel} start kredita.`),
      ];

  return (
    <section id="kako-radi-majstore" className="full-bleed relative scroll-mt-24 overflow-hidden bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500">
      <div className="hazard-stripes h-3 w-full opacity-90" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-5 md:grid-cols-[1.1fr_0.9fr] md:px-6 md:py-20">
        <Reveal>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.26em] text-brand-navy/70">
            {t(locale, "home.howHandymen.eyebrow", "Za majstore")}
          </p>
          <h2 className="mt-3 font-display text-[2rem] font-extrabold leading-[1.08] tracking-tight text-brand-navy sm:text-5xl">
            {t(locale, "home.howHandymen.bigTitle", "Majstore, posao vas čeka.")}
          </h2>
          <ul className="mt-6 space-y-3">
            {perks.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[15px] font-semibold text-brand-navy sm:text-base">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-navy text-amber-300">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
                </span>
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            {registerCta ? (
              <Link
                href={registerCta.href}
                className="btn-shine inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-brand-navy px-8 text-base font-extrabold text-white shadow-[0_20px_44px_-18px_rgba(10,22,40,0.8)] transition hover:bg-[#13233d] active:scale-[0.99]"
              >
                {t(locale, "home.howHandymen.registerFree", "Registruj se besplatno")}
                <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
            ) : null}
            <Link
              href={contactsFree ? "/kako-radi-majstori" : "/kako-radi-majstori#krediti"}
              className="inline-flex min-h-[48px] items-center justify-center text-sm font-bold text-brand-navy underline-offset-4 hover:underline"
            >
              {contactsFree
                ? t(locale, "home.howHandymen.detailsCta", "Detaljno za majstore")
                : t(locale, "home.howHandymen.creditsCta", "Kako rade krediti?")}
            </Link>
          </div>
        </Reveal>

        {/* Animirani prikaz obavještenja na telefonu */}
        <Reveal delay={150} className="relative mx-auto w-full max-w-[340px]">
          <div className="animate-float">
            <div className="rounded-[2rem] border-[6px] border-brand-navy bg-brand-navy p-2 shadow-[0_40px_80px_-30px_rgba(10,22,40,0.75)]">
              <div className="rounded-[1.5rem] bg-gradient-to-b from-slate-800 to-slate-900 px-3 pb-6 pt-3">
                <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-white/20" />
                <p className="px-1 text-center font-display text-3xl font-bold text-white">08:14</p>
                <p className="mb-4 text-center text-[11px] text-slate-400">novi poslovi u blizini</p>
                {[
                  { cat: "Vodoinstalater", city: "Podgorica", desc: "Curi ispod sudopere, hitno", hot: true },
                  { cat: "Električar", city: "Budva", desc: "Ugradnja 6 rasvjetnih tijela", hot: false },
                ].map((n, idx) => (
                  <div key={n.cat} className={`relative rounded-2xl bg-white/95 p-3 shadow-lg ${idx ? "mt-2 scale-[0.96] opacity-80" : ""}`}>
                    <div className="flex items-center gap-2">
                      <span className="relative inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400 text-brand-navy">
                        <BellRing className="h-4 w-4" aria-hidden />
                        {idx === 0 ? <span className="animate-ping-slow absolute inset-0 rounded-lg bg-amber-400" aria-hidden /> : null}
                      </span>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">BrziMajstor · sada</p>
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-slate-900">Novi posao: {n.cat}</p>
                    <p className="text-[13px] text-slate-600">{n.desc}</p>
                    <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                      <MapPin className="h-3 w-3" aria-hidden /> {n.city}
                      {n.hot ? <span className="ml-1 rounded bg-red-100 px-1.5 py-px font-bold text-red-700">HITNO</span> : null}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
      <div className="hazard-stripes h-3 w-full opacity-90" aria-hidden />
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
