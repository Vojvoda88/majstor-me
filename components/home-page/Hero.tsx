"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight, Check, HardHat } from "lucide-react";
import { HERO_IMAGE } from "@/lib/homepage-data";
import { WorkOrderCard } from "./work-order-card";
import { useUiLanguage } from "@/lib/i18n/ui-language";
import { t } from "@/lib/i18n/messages";

function formatHandymanBadge(count: number | null | undefined): string {
  if (!Number.isFinite(count) || (count ?? 0) <= 0) return "100+";
  return `${Math.max(10, Math.floor((count as number) / 10) * 10)}+`;
}

/** Istaknut ulaz za nove majstore. */
function HandymanJoinCard() {
  return (
    <div className="max-w-md">
      <Link
        href="/register?type=majstor"
        className="group flex items-center gap-3.5 rounded-2xl border-2 border-amber-400/70 bg-gradient-to-r from-amber-400/20 via-amber-400/10 to-transparent p-3.5 pr-4 text-left backdrop-blur transition hover:border-amber-300 hover:from-amber-400/30"
      >
        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-brand-navy shadow-[0_10px_24px_-10px_rgba(245,158,11,0.9)]">
          <HardHat className="h-6 w-6" strokeWidth={2.2} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[16px] font-extrabold leading-tight text-white">Vi ste majstor?</span>
          <span className="block text-[13px] font-medium leading-snug text-slate-200">Prijavite se besplatno i dobijajte poslove na telefon</span>
        </span>
        <ArrowRight className="h-5 w-5 shrink-0 text-amber-300 transition group-hover:translate-x-1" aria-hidden />
      </Link>
      <p className="mt-2.5 text-center text-sm text-slate-300 md:text-left">
        Već imate nalog?{" "}
        <Link href="/login" className="font-semibold text-white underline underline-offset-2">
          Prijavi se
        </Link>
      </p>
    </div>
  );
}

export function Hero({ serviceCounts = {} }: { serviceCounts?: Record<string, number> }) {
  const locale = useUiLanguage();
  const { data: session, status } = useSession();
  const role = session?.user?.role;
  const isHandyman = status === "authenticated" && role === "HANDYMAN";
  const isUser = status === "authenticated" && role === "USER";
  const [handymanBadge, setHandymanBadge] = useState("100+");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/stats/platform", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { handymanCount?: number | null };
        if (!cancelled) setHandymanBadge(formatHandymanBadge(data.handymanCount));
      } catch {
        // zadrži podrazumijevanu vrijednost
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const tapeItems = [
    `${handymanBadge} ${t(locale, "home.tape.handymen", "majstora")}`,
    t(locale, "home.tape.services", "15 vrsta usluga"),
    t(locale, "home.tape.cities", "20 gradova"),
    t(locale, "home.tape.free", "0 € za kupce"),
    t(locale, "home.tape.noReg", "bez registracije"),
    t(locale, "home.tape.direct", "dogovor direktno sa majstorom"),
  ];

  return (
    <section id="home-hero" className="relative w-full overflow-hidden text-white">
      {/* pozadina: fotografija + nacrt-mreža */}
      <div className="absolute inset-0" aria-hidden>
        <Image
          src={HERO_IMAGE}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_30%] md:object-[70%_30%]"
        />
        <div className="absolute inset-0 bg-[#0a1628]/85 md:bg-transparent md:bg-gradient-to-r md:from-[#0a1628] md:via-[#0a1628]/90 md:to-[#0a1628]/40" />
        <div className="bg-blueprint absolute inset-0 opacity-70 [background-color:transparent]" />
        <div className="absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" />
      </div>

      <div className="relative z-[1] mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-10 px-4 pb-14 pt-[max(5.25rem,env(safe-area-inset-top)+4rem)] sm:px-5 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:gap-12 md:px-6 md:pb-20 md:pt-32">
        <div className="min-w-0 text-center md:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[12px] font-bold text-slate-100 backdrop-blur">
            <span className="relative inline-flex h-2.5 w-2.5">
              <span className="animate-ping-slow absolute inset-0 rounded-full bg-emerald-400" aria-hidden />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            {t(locale, "home.hero.live", "Majstori širom Crne Gore primaju poslove")}
          </p>

          <h1 className="mt-5 font-display text-[2.3rem] font-extrabold leading-[1.04] tracking-tight sm:text-5xl lg:text-[4rem]">
            {isHandyman ? (
              t(locale, "home.hero.handymanHeadline", "Tražite novi posao?")
            ) : (
              <>
                {t(locale, "home.hero.headline", "Treba vam majstor?")}
                <span className="mt-1 block text-gradient-amber">
                  {t(locale, "home.hero.headline2", "Pošaljite nalog.")}
                </span>
              </>
            )}
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-[16px] font-medium leading-relaxed text-slate-200 sm:text-lg md:mx-0">
            {isHandyman
              ? t(locale, "home.hero.handymanSubline", "Pregledajte otvorene zahtjeve u vašim kategorijama i javite se kupcu.")
              : t(
                  locale,
                  "home.hero.sublineNew",
                  "Izaberete uslugu i grad, a majstori za taj posao dobiju vaš nalog na telefon i javljaju vam se."
                )}
          </p>

          {isHandyman || isUser ? (
            <div className="mx-auto mt-8 grid max-w-md gap-3 sm:grid-cols-2 md:mx-0">
              <Link
                href={isHandyman ? "/dashboard/handyman" : "/request/create"}
                className="btn-shine inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 px-6 text-base font-extrabold text-brand-navy shadow-[0_18px_40px_-16px_rgba(245,158,11,0.85)]"
              >
                {isHandyman
                  ? t(locale, "home.hero.availableJobsCta", "Dostupni poslovi")
                  : t(locale, "home.hero.primaryCta", "Zatraži majstora")}
              </Link>
              <Link
                href={isHandyman ? "/dashboard/handyman/offers" : "/dashboard/user"}
                className="glass-dark inline-flex min-h-[56px] items-center justify-center rounded-2xl px-6 text-base font-bold text-white transition hover:bg-white/15"
              >
                {isHandyman
                  ? t(locale, "home.hero.myOffersCta", "Moje ponude")
                  : t(locale, "home.hero.myRequestsCta", "Moji zahtjevi")}
              </Link>
            </div>
          ) : (
            <ul className="mx-auto mt-7 hidden max-w-md space-y-3 md:mx-0 md:block">
              {[
                t(locale, "home.hero.point1", "Bez zvanja redom i traženja brojeva"),
                t(locale, "home.hero.point2", "Majstori za vaš posao dobiju obavještenje odmah"),
                t(locale, "home.hero.point3", "Cijenu i termin dogovarate direktno"),
              ].map((p) => (
                <li key={p} className="flex items-center gap-3 text-[15px] font-semibold text-slate-100">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-amber-400 text-brand-navy">
                    <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          )}

          {status !== "authenticated" ? (
            <div className="mt-8 hidden md:block">
              <HandymanJoinCard />
            </div>
          ) : null}
        </div>

        {!isHandyman && !isUser ? (
          <div className="min-w-0 pt-2 md:pt-0">
            <WorkOrderCard counts={serviceCounts} />
            {status !== "authenticated" ? (
              <div className="mt-6 md:hidden">
                <HandymanJoinCard />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* metar-traka sa činjenicama */}
      <div className="tape-measure relative z-[1] overflow-hidden border-y-2 border-[#0a1628] py-2.5 pt-[18px] text-brand-navy shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)]">
        <div className="animate-marquee flex w-max gap-10 whitespace-nowrap">
          {[0, 1].map((dup) => (
            <ul key={dup} className="flex shrink-0 items-center gap-10" aria-hidden={dup === 1}>
              {tapeItems.map((item) => (
                <li key={item} className="inline-flex items-center gap-3 font-display text-[15px] font-extrabold uppercase tracking-[0.08em]">
                  <span className="inline-block h-2 w-2 rotate-45 bg-brand-navy" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
