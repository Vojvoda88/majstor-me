"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, PhoneMissed, AlertCircle } from "lucide-react";
import { RateHandymen } from "./rate-handymen";

export function FeedbackThanks() {
  const sp = useSearchParams();
  const a = sp.get("a");
  const r = sp.get("r");
  const sig = sp.get("s");

  if (a === "da") {
    return (
      <>
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Odlično, hvala!</h1>
        <p className="mt-3 text-slate-600">
          Drago nam je da vam se majstor javio.
        </p>
        {r && sig ? <RateHandymen requestId={r} sig={sig} /> : null}
        <Link href="/" className="mt-8 inline-block font-semibold text-blue-600 hover:underline">
          Na početnu
        </Link>
      </>
    );
  }

  if (a === "ne") {
    return (
      <>
        <PhoneMissed className="mx-auto h-14 w-14 text-amber-600" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Hvala što ste nam javili</h1>
        <p className="mt-3 text-slate-600">
          Žao nam je što vam se još niko nije javio. Odmah ćemo obavijestiti još majstora za vaš posao i javiti vam se.
        </p>
        <Link
          href="/request/create"
          className="mt-8 inline-flex h-12 items-center justify-center rounded-xl bg-blue-600 px-6 font-semibold text-white hover:bg-blue-700"
        >
          Pošalji novi zahtjev
        </Link>
      </>
    );
  }

  return (
    <>
      <AlertCircle className="mx-auto h-14 w-14 text-slate-400" aria-hidden />
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Link nije ispravan</h1>
      <p className="mt-3 text-slate-600">Ovaj link nije važeći. Ako vam treba majstor, pošaljite novi zahtjev.</p>
      <Link href="/" className="mt-8 inline-block font-semibold text-blue-600 hover:underline">
        Na početnu
      </Link>
    </>
  );
}
