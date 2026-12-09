"use client";

import { useMemo, useState } from "react";
import type { PriceItem } from "@/lib/price-guide";
import { formatEur } from "@/lib/price-guide";

/**
 * Kalkulator okvirne cijene: korisnik unosi količine po stavkama i odmah vidi raspon (min–max).
 */
type CalculatorLabels = {
  laborOnly: string;
  quantity: string;
  estimate: string;
  enterQuantities: string;
  estimateNote: string;
};

const DEFAULT_LABELS: CalculatorLabels = {
  laborOnly: "samo rad",
  quantity: "Količina",
  estimate: "Okvirna cijena",
  enterQuantities: "Unesite količine",
  estimateNote: "Procjena je informativna. Tačnu cijenu daje majstor nakon što vidi posao.",
};

export function PriceCalculator({
  items,
  labels = DEFAULT_LABELS,
}: {
  items: (PriceItem & { unitLabel?: string })[];
  labels?: CalculatorLabels;
}) {
  const [qty, setQty] = useState<Record<string, number>>(() =>
    Object.fromEntries(items.map((i) => [i.id, i.defaultQty]))
  );

  const total = useMemo(() => {
    let min = 0;
    let max = 0;
    for (const i of items) {
      const q = qty[i.id] ?? 0;
      min += q * i.min;
      max += q * i.max;
    }
    return { min, max };
  }, [items, qty]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <ul className="divide-y divide-slate-100">
        {items.map((i) => (
          <li key={i.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-slate-900">{i.label}</p>
              <p className="mt-0.5 text-sm text-slate-500">
                {formatEur(i.min)} – {formatEur(i.max)} / {i.unitLabel ?? i.unit}
                {i.labor ? ` · ${labels.laborOnly}` : ""}
                {i.note ? ` · ${i.note}` : ""}
              </p>
            </div>
            <label className="flex shrink-0 items-center gap-2">
              <span className="sr-only">
                {labels.quantity} ({i.unitLabel ?? i.unit})
              </span>
              <input
                type="number"
                inputMode="decimal"
                min={0}
                step={i.unit === "kom" || i.unit === "paušal" ? 1 : 0.5}
                value={Number.isFinite(qty[i.id]) ? qty[i.id] : 0}
                onChange={(e) => {
                  const v = parseFloat(e.target.value.replace(",", "."));
                  setQty((prev) => ({ ...prev, [i.id]: Number.isFinite(v) && v > 0 ? v : 0 }));
                }}
                className="w-24 rounded-xl border border-slate-300 px-3 py-2 text-right text-base text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              <span className="w-16 text-sm text-slate-500">{i.unitLabel ?? i.unit}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="rounded-b-2xl border-t border-blue-100 bg-gradient-to-br from-blue-50 to-white p-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-800">{labels.estimate}</p>
        <p className="mt-1 font-display text-3xl font-black tracking-tight text-slate-950" aria-live="polite">
          {total.max > 0 ? `${formatEur(total.min)} – ${formatEur(total.max)}` : labels.enterQuantities}
        </p>
        <p className="mt-2 text-sm text-slate-600">
          {labels.estimateNote}
        </p>
      </div>
    </div>
  );
}
