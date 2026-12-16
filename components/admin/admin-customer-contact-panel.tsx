"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, MessageCircle, Phone } from "lucide-react";
import { phoneDigitsForMessaging } from "@/lib/contact-links";

type Template = "primljen" | "majstor" | "pitanje";

type Props = {
  requestId: string;
  customerName: string | null;
  phone: string | null;
  viberPhone: string | null;
  whatsappPhone: string | null;
  title: string | null;
  category: string;
  city: string;
  /** Imena majstora koji su uzeli kontakt, redom. */
  unlockedNames: string[];
  feedback: { answer: "da" | "ne"; at: string } | null;
  feedbackYesUrl: string;
  feedbackNoUrl: string;
};

function firstName(name: string | null): string {
  return (name ?? "").trim().split(/\s+/)[0] ?? "";
}

function buildText(p: Props, tpl: Template): string {
  const fn = firstName(p.customerName);
  const hi = fn && fn.toLowerCase() !== "guest" ? `Poštovani ${fn},` : "Poštovani,";
  const what = p.title?.trim() ? `„${p.title.trim()}“` : `za ${p.category}`;
  const names = p.unlockedNames.length > 0 ? p.unlockedNames.join(", ") : "majstor";
  const sign = ["", "Srdačan pozdrav,", "BrziMajstor.ME"];
  if (tpl === "primljen") {
    return [
      hi,
      `primili smo Vaš zahtjev ${what} (${p.category}, ${p.city}) i poslali ga majstorima.`,
      "Majstor će Vas pozvati na ovaj broj — poziv može stići sa broja koji nemate sačuvan, pa se javite.",
      ...sign,
    ].join("\n");
  }
  if (tpl === "majstor") {
    return [
      hi,
      `javljamo se iz BrziMajstor.ME povodom Vašeg zahtjeva ${what} (${p.category}, ${p.city}).`,
      `${p.unlockedNames.length > 1 ? "Majstori" : "Majstor"} ${names} ${
        p.unlockedNames.length > 1 ? "su preuzeli" : "je preuzeo"
      } Vaš kontakt i javiće Vam se na ovaj broj — poziv može stići sa nepoznatog broja.`,
      "",
      "Kada Vas majstor pozove, javite nam jednim klikom:",
      `Javio mi se: ${p.feedbackYesUrl}`,
      `Nije se javio: ${p.feedbackNoUrl}`,
      ...sign,
    ].join("\n");
  }
  return [
    hi,
    `da li Vam se javio majstor povodom zahtjeva ${what}?`,
    `Javio se: ${p.feedbackYesUrl}`,
    `Nije se javio: ${p.feedbackNoUrl}`,
    "(ili samo odgovorite na ovu poruku)",
    ...sign,
  ].join("\n");
}

export function AdminCustomerContactPanel(props: Props) {
  const hasUnlocks = props.unlockedNames.length > 0;
  const [tpl, setTpl] = useState<Template>(hasUnlocks ? "majstor" : "primljen");
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState<Record<string, boolean>>({});
  const storageKey = `bm:admin:customer-msg:${props.requestId}`;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) setSent(JSON.parse(raw) as Record<string, boolean>);
    } catch {
      /* ignore */
    }
  }, [storageKey]);

  const markSent = (k: Template) => {
    setSent((prev) => {
      const next = { ...prev, [k]: true };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const text = useMemo(() => buildText(props, tpl), [props, tpl]);
  const viber = props.viberPhone || props.phone;
  const wa = props.whatsappPhone || props.phone;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      markSent(tpl);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  const tabs: { key: Template; label: string; show: boolean }[] = [
    { key: "primljen", label: "Zahtjev primljen", show: true },
    { key: "majstor", label: "Majstor se javlja", show: hasUnlocks },
    { key: "pitanje", label: "Da li se javio?", show: hasUnlocks },
  ];

  return (
    <section className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">Javi kupcu</h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {props.customerName?.trim() || "Kupac"} · {props.phone || "bez telefona"}
          </p>
        </div>
        {props.feedback ? (
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              props.feedback.answer === "da" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
            }`}
          >
            Kupac: {props.feedback.answer === "da" ? "majstor se javio ✓" : "niko se nije javio ✗"} ·{" "}
            {new Date(props.feedback.at).toLocaleString("sr-Latn-ME", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })}
          </span>
        ) : hasUnlocks ? (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            Kupac još nije odgovorio
          </span>
        ) : null}
      </div>

      <p className="mt-3 text-sm text-slate-700">
        {hasUnlocks ? (
          <>
            Kontakt uzeli: <strong>{props.unlockedNames.join(", ")}</strong>
          </>
        ) : (
          "Još niko nije uzeo kontakt."
        )}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {tabs
          .filter((t) => t.show)
          .map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTpl(t.key)}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                tpl === t.key ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 bg-white text-slate-700"
              }`}
            >
              {t.label}
              {sent[t.key] ? " · poslato" : ""}
            </button>
          ))}
      </div>

      <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-3 font-sans text-sm text-slate-800">{text}</pre>

      {props.phone || viber || wa ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {viber ? (
            <a
              href={`viber://chat?number=%2B${phoneDigitsForMessaging(viber)}`}
              onClick={() => {
                void navigator.clipboard?.writeText(text).catch(() => {});
                setCopied(true);
                markSent(tpl);
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#7360f2] px-3.5 text-sm font-bold text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden /> Viber
            </a>
          ) : null}
          {wa ? (
            <a
              href={`https://wa.me/${phoneDigitsForMessaging(wa)}?text=${encodeURIComponent(text)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => markSent(tpl)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#25d366] px-3.5 text-sm font-bold text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
            </a>
          ) : null}
          {props.phone ? (
            <a
              href={`tel:${props.phone.replace(/[^\d+]/g, "")}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 text-sm font-bold text-slate-800"
            >
              <Phone className="h-4 w-4" aria-hidden /> Pozovi
            </a>
          ) : null}
          <button
            type="button"
            onClick={copy}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 text-sm font-bold text-slate-800"
          >
            {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
            {copied ? "Kopirano" : "Kopiraj"}
          </button>
        </div>
      ) : (
        <p className="mt-3 text-sm text-amber-700">Kupac nije ostavio broj telefona.</p>
      )}
    </section>
  );
}
