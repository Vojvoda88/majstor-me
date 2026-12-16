"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, MessageCircle, Phone, Search } from "lucide-react";
import { phoneDigitsForMessaging } from "@/lib/contact-links";
import type { OutreachHandyman } from "@/lib/admin/request-outreach";

type Props = {
  requestId: string;
  category: string;
  city: string;
  title: string | null;
  siteUrl: string;
  handymen: OutreachHandyman[];
  /** Najviše majstora koji mogu uzeti kontakt (lib/lead-cap.ts). */
  maxUnlocks: number;
};

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}

function buildMessage(p: Props, name: string, freeSlots: number): string {
  const fn = firstName(name);
  const hi = fn ? `Poštovani ${fn},` : "Poštovani,";
  const what = p.title ? `: „${p.title}“` : "";
  return [
    hi,
    `na BrziMajstor.ME je stigao novi zahtjev za Vašu uslugu (${p.category}, ${p.city})${what}.`,
    `Slobodnih mjesta: ${freeSlots} od ${p.maxUnlocks} — kontakt dobijaju majstori koji se prvi jave.`,
    `Kontakt kupca možete preuzeti besplatno ovdje: ${p.siteUrl.replace(/\/$/, "")}/request/${p.requestId}`,
    "",
    "Srdačan pozdrav,",
    "BrziMajstor.ME",
  ].join("\n");
}

/** Viber: otvara chat sa već upisanom porukom (draft) — na telefonu sa instaliranim Viberom. */
function viberLink(phone: string, text: string): string {
  const d = phoneDigitsForMessaging(phone);
  void d;
  // viber://chat ne radi u novom Viberu ("Zahtev nije dostupan"). forward otvara Viber sa gotovom porukom,
  // ti samo izabereš kontakt (broj je kopiran na klik, zalijepi ga u pretragu).
  return `viber://forward?text=${encodeURIComponent(text)}`;
}

function whatsappLink(phone: string, text: string): string {
  const d = phoneDigitsForMessaging(phone);
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
}

export function AdminRequestOutreachPanel(props: Props) {
  const storageKey = `bm:admin:outreach:${props.requestId}`;
  const [sent, setSent] = useState<Record<string, boolean>>({});
  const [onlyCity, setOnlyCity] = useState(true);
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) setSent(JSON.parse(raw) as Record<string, boolean>);
    } catch {
      /* ignore */
    }
  }, [storageKey]);

  const markSent = (id: string, value = true) => {
    setSent((prev) => {
      const next = { ...prev };
      if (value) next[id] = true;
      else delete next[id];
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const cityCount = props.handymen.filter((h) => h.cityMatch).length;
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return props.handymen.filter((h) => {
      if (onlyCity && !h.cityMatch && !h.unlocked) return false;
      if (!needle) return true;
      return (
        h.name.toLowerCase().includes(needle) ||
        h.cities.some((c) => c.toLowerCase().includes(needle)) ||
        (h.phone ?? "").includes(needle)
      );
    });
  }, [props.handymen, onlyCity, q]);

  const sentCount = Object.values(sent).filter(Boolean).length;
  const unlockedCount = props.handymen.filter((h) => h.unlocked).length;
  const freeSlots = Math.max(0, props.maxUnlocks - unlockedCount);

  return (
    <section className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Pošalji majstorima sa svog broja</h2>
          <p className="mt-1 text-sm text-slate-600">
            Redom odozgo: prvo majstori iz grada zahtjeva koji nemaju push obavještenja. Dodirni Viber ili WhatsApp — otvoriće se chat sa već napisanom porukom. Push i email idu automatski.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <p
            className={`rounded-full px-3 py-1 text-sm font-bold ${
              freeSlots > 0 ? "bg-blue-50 text-blue-800" : "bg-red-50 text-red-700"
            }`}
          >
            {freeSlots > 0 ? `Slobodno: ${freeSlots} od ${props.maxUnlocks}` : "Popunjeno"}
          </p>
          <p className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-800">
            Poslato: {sentCount}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[12rem] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Traži po imenu, gradu ili broju"
            className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-400"
          />
        </label>
        <button
          type="button"
          onClick={() => setOnlyCity((v) => !v)}
          className={`h-10 rounded-xl border px-3 text-sm font-semibold ${
            onlyCity ? "border-blue-300 bg-blue-50 text-blue-800" : "border-slate-200 bg-white text-slate-700"
          }`}
        >
          {onlyCity ? `Samo ${props.city} (${cityCount})` : `Svi za ovu uslugu (${props.handymen.length})`}
        </button>
      </div>

      {list.length === 0 ? (
        <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
          Nema majstora za ovaj filter.{" "}
          {onlyCity && (
            <button type="button" className="font-semibold text-blue-700 underline" onClick={() => setOnlyCity(false)}>
              Prikaži majstore iz drugih gradova
            </button>
          )}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100">
          {list.map((h) => {
            const msg = buildMessage(props, h.name, freeSlots);
            const viber = h.viberPhone || h.phone;
            const wa = h.whatsappPhone || h.phone;
            const isSent = !!sent[h.userId];
            return (
              <li key={h.userId} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
                    <a href={`/admin/handymen/${h.userId}`} className="hover:underline">
                      {h.name}
                    </a>
                    {h.unlocked && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">uzeo kontakt</span>
                    )}
                    {isSent && !h.unlocked && (
                      <button
                        type="button"
                        onClick={() => markSent(h.userId, false)}
                        title="Samo znači da si kliknuo dugme — ne da je poruka stigla. Dodirni da skloniš oznaku."
                        className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-800"
                      >
                        kliknuto ✕
                      </button>
                    )}
                    {!h.hasPush && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">bez pusha</span>
                    )}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {h.cities.join(", ") || "grad nije unesen"} · {h.phone ?? "bez broja"}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {viber && (
                    <a
                      href={viberLink(viber, msg)}
                      onClick={() => {
                        void navigator.clipboard?.writeText("+" + phoneDigitsForMessaging(viber)).catch(() => {});
                        markSent(h.userId);
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#7360f2] px-3 text-sm font-bold text-white"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden />
                      Viber
                    </a>
                  )}
                  {wa && (
                    <a
                      href={whatsappLink(wa, msg)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => markSent(h.userId)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#25D366] px-3 text-sm font-bold text-white"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden />
                      WhatsApp
                    </a>
                  )}
                  {h.phone && (
                    <a
                      href={`tel:${h.phone}`}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700"
                    >
                      <Phone className="h-4 w-4" aria-hidden />
                      Pozovi
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(msg);
                        setCopied(h.userId);
                        markSent(h.userId);
                        window.setTimeout(() => setCopied(null), 1500);
                      } catch {
                        /* ignore */
                      }
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700"
                    title="Kopiraj poruku"
                  >
                    {copied === h.userId ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    Kopiraj
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
