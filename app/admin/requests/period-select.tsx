"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

const OPTIONS = [
  { v: "", label: "Svi datumi" },
  { v: "danas", label: "Danas" },
  { v: "2d", label: "Zadnja 2 dana" },
  { v: "7d", label: "Zadnjih 7 dana" },
  { v: "30d", label: "Zadnjih 30 dana" },
];

export function PeriodSelect({ value }: { value: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  return (
    <select
      aria-label="Period"
      value={value}
      onChange={(e) => {
        const q = new URLSearchParams(params.toString());
        if (e.target.value) q.set("period", e.target.value);
        else q.delete("period");
        q.delete("page");
        router.push(`${pathname}${q.toString() ? `?${q}` : ""}`);
      }}
      className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800"
    >
      {OPTIONS.map((o) => (
        <option key={o.v} value={o.v}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
