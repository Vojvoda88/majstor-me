"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { FAQ_ITEMS } from "@/lib/faq-data";
import { Reveal } from "./reveal";

/** Česta pitanja kao „lista za provjeru“ na tabli sa štipaljkom. */
export function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="scroll-mt-20 py-12 md:scroll-mt-24 md:py-24">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-amber-600">Pitanja</p>
          <h2 className="mt-2 font-display text-[2rem] font-bold leading-[1.1] tracking-tight text-brand-navy sm:text-5xl">
            Prije nego što
            <br />
            pošaljete nalog
          </h2>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-slate-600 sm:text-base">
            Najčešća pitanja kupaca i majstora — kratko i jasno.
          </p>
        </Reveal>

        <Reveal delay={120}>
          {/* tabla */}
          <div className="relative rounded-[1.75rem] bg-gradient-to-br from-[#1b2b45] to-[#0a1628] p-3 pt-7 shadow-[0_34px_70px_-34px_rgba(10,22,40,0.9)] sm:p-4 sm:pt-8">
            <div className="absolute -top-3 left-1/2 h-7 w-32 -translate-x-1/2 rounded-lg bg-gradient-to-b from-slate-300 via-slate-100 to-slate-400 shadow-[0_6px_14px_-4px_rgba(0,0,0,0.6)] ring-1 ring-slate-500/40" aria-hidden>
              <div className="mx-auto mt-2 h-2.5 w-16 rounded-full bg-slate-500/50" />
            </div>
            <ul className="paper-order divide-y divide-dashed divide-slate-300 overflow-hidden rounded-2xl">
              {FAQ_ITEMS.map((faq, i) => {
                const isOpen = open === i;
                const buttonId = `faq-question-${i}`;
                const panelId = `faq-answer-${i}`;
                return (
                  <li key={faq.q}>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : i)}
                      id={buttonId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="group flex min-h-[60px] w-full touch-manipulation items-start gap-3.5 px-4 py-4 text-left sm:px-6 sm:py-5"
                    >
                      <span
                        className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 font-display text-[11px] font-extrabold transition ${
                          isOpen
                            ? "border-amber-500 bg-amber-400 text-brand-navy"
                            : "border-slate-400 text-slate-500 group-hover:border-amber-500"
                        }`}
                        aria-hidden
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="flex-1 font-display text-[16px] font-bold leading-snug text-brand-navy sm:text-[17px]">
                        {faq.q}
                      </span>
                      <Plus
                        className={`mt-0.5 h-5 w-5 shrink-0 text-amber-600 transition duration-300 ${isOpen ? "rotate-45" : ""}`}
                        aria-hidden
                      />
                    </button>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className={`grid transition-all duration-300 ease-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                    >
                      <div className="overflow-hidden">
                        <p className="px-4 pb-5 pl-[3.6rem] text-[15px] leading-relaxed text-slate-700 sm:px-6 sm:pl-[4.1rem]">
                          {faq.a}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
