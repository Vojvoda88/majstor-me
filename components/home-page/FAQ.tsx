"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { FAQ_ITEMS } from "@/lib/faq-data";

export function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 py-8 md:scroll-mt-24 md:py-12">
      <h2 className="text-center font-display text-[1.5rem] font-bold tracking-tight text-slate-900 sm:text-3xl">
        Česta pitanja
      </h2>

      <div className="mt-6 space-y-2 md:mt-8">
        {FAQ_ITEMS.map((faq, i) => {
          const isOpen = open === i;
          const buttonId = `faq-question-${i}`;
          const panelId = `faq-answer-${i}`;
          return (
            <div
              key={faq.q}
              className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                isOpen ? "border-slate-300 bg-white shadow-sm" : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex min-h-[52px] w-full touch-manipulation cursor-pointer items-center gap-3 px-4 py-3.5 text-left md:px-5"
              >
                <span className="flex-1 pr-2 text-[15px] font-semibold leading-snug text-slate-900 md:text-base">
                  {faq.q}
                </span>
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-500"
                >
                  <ChevronDown className={`h-4 w-4 transition duration-300 ${isOpen ? "rotate-180" : ""}`} />
                </span>
              </button>
              {isOpen && (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="border-t border-slate-100 px-4 py-4 text-[15px] leading-relaxed text-slate-700 md:px-5"
                >
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
