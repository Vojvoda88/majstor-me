"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

/** Nakon uspješnog slanja zahtjeva (ulogovan USER) — ?created=1&requestId=... */
export function RequestCreatedDashboardBanner() {
  const searchParams = useSearchParams();
  const created = searchParams.get("created") === "1";
  const requestId = searchParams.get("requestId")?.trim() ?? "";

  if (!created) return null;

  return (
    <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:p-5">
      <div className="flex gap-3">
        <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-600" />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-emerald-900">Zahtjev je uspješno poslat</h2>
          <p className="mt-2 text-sm leading-relaxed text-emerald-800">
            Administrator će uskoro pregledati zahtjev. Nakon odobrenja majstori će moći slati ponude. Status pratite
            ovdje u „Mojim zahtjevima”.
          </p>
          {requestId && (
            <Link
              href={`/request/${requestId}?created=1`}
              className="mt-3 inline-block text-sm font-semibold text-emerald-900 underline underline-offset-2 hover:text-emerald-950"
            >
              Otvori detalje zahtjeva →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
