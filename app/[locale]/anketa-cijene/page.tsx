import { Suspense } from "react";
import type { Metadata } from "next";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PriceSurveyForm } from "@/components/price-guide/price-survey-form";
import { PRICE_GUIDES } from "@/lib/price-guide";

export const metadata: Metadata = {
  title: "Anketa za majstore: vaše cijene rada",
  description: "Kratka anketa za majstore o cijenama rada u Crnoj Gori.",
  robots: { index: false, follow: false },
};

export default function PriceSurveyPage() {
  const guides = PRICE_GUIDES.map(({ slug, name, items }) => ({ slug, name, items }));
  return (
    <div className="min-h-screen bg-brand-page pb-16 pt-16 md:pb-10 md:pt-20">
      <PublicHeader />
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Anketa za majstore · 2 minuta</p>
        <h1 className="mt-2 font-display text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
          Koliko naplaćujete? Pomozite nam da objavimo prave cijene
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-700">
          U Crnoj Gori skoro da nema objavljenih cijena rada majstora, pa klijenti ne znaju šta je fer cijena. Od vaših
          odgovora pravimo <strong>javni cjenovnik „prema podacima majstora sa BrziMajstor.ME”</strong>.
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
          <li>Anonimno — objavljujemo samo zbirne raspone, nikad vaše ime ili pojedinačni odgovor.</li>
          <li>Sve je opciono — upišite samo ono što radite.</li>
          <li>Klijenti koji znaju realnu cijenu lakše prihvate vašu ponudu.</li>
        </ul>
        <div className="mt-8">
          <Suspense fallback={null}>
            <PriceSurveyForm guides={guides} />
          </Suspense>
        </div>
      </div>
      <PublicFooter />
    </div>
  );
}
