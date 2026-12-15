"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle, MessageCircleMore, MessageSquareText, Phone } from "lucide-react";
import { phoneDigitsForMessaging } from "@/lib/contact-links";

type Props = {
  customerName: string | null;
  handymanName: string | null;
  category: string;
  title: string;
  city: string;
  link: string;
  phone: string | null;
  viberPhone: string | null;
  whatsappPhone: string | null;
};

/**
 * Majstor je preuzeo kontakt: gotova poruka kupcu (sa linkom zahtjeva) + dugmad.
 * WhatsApp i SMS primaju tekst u linku; Viber ne, pa poruku kopiramo i otvaramo chat.
 */
export function HandymanQuickMessage(p: Props) {
  const first = (p.customerName ?? "").trim().split(/\s+/)[0];
  const me = (p.handymanName ?? "").trim();
  const initial = [
    `Pozdrav${first ? ` ${first}` : ""},`,
    `${me ? `ja sam ${me}, ` : ""}majstor (${p.category}) sa BrziMajstor.ME.`,
    `Vidio sam vaš zahtjev: „${p.title}“ (${p.city}).`,
    p.link,
    "",
    "Mogu da vam pomognem. Kada vam odgovara da se čujemo ili da dođem da pogledam?",
  ].join("\n");

  const [text, setText] = useState(initial);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* ignore */
    }
  }

  const enc = encodeURIComponent(text);
  const wa = p.whatsappPhone ? phoneDigitsForMessaging(p.whatsappPhone) : "";
  const vb = p.viberPhone ? phoneDigitsForMessaging(p.viberPhone) : "";
  const tel = p.phone ? p.phone.replace(/\s/g, "") : "";

  const btn =
    "inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-white transition active:scale-[0.98] sm:flex-initial sm:min-w-[160px]";

  return (
    <div className="mt-4 border-t border-slate-200/80 pt-4">
      <p className="text-sm font-bold text-brand-navy">Pošaljite kupcu poruku</p>
      <p className="mt-0.5 text-xs text-slate-500">Poruka je spremna, sa linkom ovog zahtjeva. Možete je izmijeniti.</p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-[14px] leading-snug text-slate-800 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/40"
      />
      <div className="mt-2 flex flex-wrap gap-2">
        {vb.length >= 8 ? (
          <a
            href={`viber://chat?number=%2B${vb}`}
            onClick={() => void copy()}
            className={`${btn} bg-[#7360F2] hover:bg-[#6350E0]`}
          >
            <MessageCircleMore className="h-5 w-5" aria-hidden /> Viber
          </a>
        ) : null}
        {wa.length >= 8 ? (
          <a
            href={`https://wa.me/${wa}?text=${enc}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btn} bg-[#25D366] hover:bg-[#20BD5A]`}
          >
            <MessageCircle className="h-5 w-5" aria-hidden /> WhatsApp
          </a>
        ) : null}
        {tel ? (
          <a href={`sms:${tel}?body=${enc}`} className={`${btn} bg-slate-700 hover:bg-slate-800`}>
            <MessageSquareText className="h-5 w-5" aria-hidden /> SMS
          </a>
        ) : null}
        {tel ? (
          <a href={`tel:${tel}`} className={`${btn} bg-brand-navy hover:bg-[#13233d]`}>
            <Phone className="h-5 w-5" aria-hidden /> Pozovi
          </a>
        ) : null}
        <button
          type="button"
          onClick={() => void copy()}
          className={`${btn} border border-slate-200 bg-white !text-brand-navy hover:bg-slate-50`}
        >
          {copied ? <Check className="h-5 w-5 text-emerald-600" aria-hidden /> : <Copy className="h-5 w-5" aria-hidden />}
          {copied ? "Kopirano" : "Kopiraj"}
        </button>
      </div>
      {vb.length >= 8 ? (
        <p className="mt-2 text-[11.5px] text-slate-500">
          Viber ne prima gotov tekst — kad kliknete Viber, poruka se kopira, pa je samo zalijepite u chat.
        </p>
      ) : null}
    </div>
  );
}
