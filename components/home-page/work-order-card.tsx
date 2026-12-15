"use client";

import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  AirVent,
  AppWindow,
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  X,
  BrickWall,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Drill,
  Flame,
  Grid3x3,
  Hammer,
  HelpCircle,
  KeyRound,
  Layers2,
  Loader2,
  Mail,
  MessageCircle,
  MapPin,
  Mountain,
  PaintRoller,
  Phone,
  Shovel,
  SprayCan,
  Truck,
  User,
  Waves,
  Landmark,
  Wrench,
  Zap,
} from "lucide-react";
import { ACTIVE_INTERNAL_CATEGORY_NAMES, CATEGORY_CONFIG, REQUEST_CATEGORY_FALLBACK } from "@/lib/categories";
import { getCategoryImageUrl } from "@/lib/category-images";
import { createRequestAction } from "@/app/actions/create-request";
import { trackOncePerSession } from "@/lib/visitor-analytics";
import { useUiLanguage } from "@/lib/i18n/ui-language";

/** Osnovni alat svakog zanata. */
const TOOL: Record<string, LucideIcon> = {
  Vodoinstalater: Wrench,
  Električar: Zap,
  "Klima servis": AirVent,
  Keramičar: Grid3x3,
  Stolar: Hammer,
  "PVC stolarija": AppWindow,
  Bravar: KeyRound,
  Moler: PaintRoller,
  Gipsar: Layers2,
  "Fasade / izolacija": Building2,
  "Grubi građevinski radovi": BrickWall,
  Čišćenje: SprayCan,
  Selidbe: Truck,
  "Dvorište / bašta": Shovel,
  "Sitni kućni poslovi": Drill,
  [REQUEST_CATEGORY_FALLBACK]: HelpCircle,
};

const SLUG_BY_INTERNAL: Record<string, string> = Object.fromEntries(CATEGORY_CONFIG.map((c) => [c.internalCategory, c.slug]));

const ALL_SERVICES: string[] = [...ACTIVE_INTERNAL_CATEGORY_NAMES];
const TOP_COUNT = 6;

function majstoraLabel(n: number) {
  return n % 10 === 1 && n % 100 !== 11 ? `${n} majstor` : `${n} majstora`;
}
const SERVICE_LABEL: Record<string, string> = {
  [REQUEST_CATEGORY_FALLBACK]: "Nešto drugo",
  "Grubi građevinski radovi": "Građevina",
  "Fasade / izolacija": "Fasade",
  "Dvorište / bašta": "Bašta",
  "Sitni kućni poslovi": "Sitni poslovi",
  "Klima servis": "Klima",
};
const label = (s: string) => SERVICE_LABEL[s] ?? s;
/** Kratko: šta taj majstor radi. */
const SERVICE_SUB: Record<string, string> = {
  Vodoinstalater: "cijevi, slavine, bojler",
  Električar: "struja, svjetla",
  "Klima servis": "ugradnja, servis",
  Moler: "krečenje",
  Keramičar: "pločice",
  Čišćenje: "stanovi, lokali",
  Stolar: "namještaj",
  "PVC stolarija": "prozori, vrata",
  Bravar: "brave, ograde",
  Gipsar: "plafoni, zidovi",
  "Fasade / izolacija": "fasade, izolacija",
  "Grubi građevinski radovi": "zidanje, beton",
  Selidbe: "prevoz stvari",
  "Dvorište / bašta": "košenje, sređivanje",
  "Sitni kućni poslovi": "montaža, popravke",
  [REQUEST_CATEGORY_FALLBACK]: "opišite sami",
};

const REGIONS: { name: string; icon: LucideIcon; cities: string[] }[] = [
  { name: "Centar", icon: Landmark, cities: ["Podgorica", "Nikšić", "Cetinje", "Danilovgrad", "Tuzi", "Zeta"] },
  { name: "Primorje", icon: Waves, cities: ["Budva", "Bar", "Kotor", "Tivat", "Herceg Novi", "Ulcinj"] },
  {
    name: "Sjever",
    icon: Mountain,
    cities: [
      "Bijelo Polje",
      "Pljevlja",
      "Berane",
      "Rožaje",
      "Kolašin",
      "Mojkovac",
      "Žabljak",
      "Plav",
      "Gusinje",
      "Andrijevica",
      "Petnjica",
      "Šavnik",
      "Plužine",
    ],
  },
];

const URGENCY = [
  { v: "HITNO_DANAS", label: "Hitno", sub: "danas", icon: Flame },
  { v: "U_NAREDNA_2_DANA", label: "Uskoro", sub: "1–2 dana", icon: Clock3 },
  { v: "NIJE_HITNO", label: "Nije hitno", sub: "dogovor", icon: CalendarDays },
] as const;
type Urgency = (typeof URGENCY)[number]["v"];

const HINT: Record<string, string> = {
  Vodoinstalater: "npr. curi ispod sudopere, treba zamijeniti sifon",
  Električar: "npr. nestaje struja u kupatilu, treba nova utičnica",
  "Klima servis": "npr. servis i punjenje klime, 2 uređaja",
  Moler: "npr. krečenje stana 60 m², 3 sobe",
  Keramičar: "npr. pločice u kupatilu oko 8 m²",
  Čišćenje: "npr. generalno čišćenje stana 70 m² poslije renoviranja",
};

const STEPS = ["Usluga", "Grad", "Posao", "Kontakt"];
const DRAFT_KEY = "bm:nalog:v1";
const MAX_PHOTOS = 3;

/** Smanji sliku sa telefona prije slanja (max 1600px, JPEG) — brže i ispod limita od 3 MB. */
async function compressImage(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((res) => canvas.toBlob((b) => res(b ?? file), "image/jpeg", 0.82));
  } catch {
    return file;
  }
}

export function WorkOrderCard({ counts = {} }: { counts?: Record<string, number> }) {
  const locale = useUiLanguage();
  const { data: session } = useSession();
  const topRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState(0);
  const [service, setService] = useState("");
  const [city, setCity] = useState("");
  const [moreServices, setMoreServices] = useState(false);
  const [desc, setDesc] = useState("");
  const [urgency, setUrgency] = useState<Urgency>("NIJE_HITNO");
  const [name, setName] = useState(session?.user?.name ?? "");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [viber, setViber] = useState(false);
  const [whatsapp, setWhatsapp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(0);
  const [done, setDone] = useState<{ notified: number; href: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const restored = useRef(false);

  // Zapamti nalog ako kupac osvježi stranicu ili se vrati kasnije.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw) as Partial<{ step: number; service: string; city: string; desc: string; urgency: Urgency; name: string; phone: string; email: string; viber: boolean; whatsapp: boolean; photos: string[] }>;
        if (d.service) setService(d.service);
        if (d.city) setCity(d.city);
        if (d.desc) setDesc(d.desc);
        if (d.urgency) setUrgency(d.urgency);
        if (d.name) setName(d.name);
        if (d.phone) setPhone(d.phone);
        if (d.email) setEmail(d.email);
        if (d.viber) setViber(true);
        if (d.whatsapp) setWhatsapp(true);
        if (Array.isArray(d.photos)) setPhotos(d.photos.slice(0, MAX_PHOTOS));
        if (typeof d.step === "number" && d.service) setStep(Math.min(d.step, d.city ? 3 : 1));
      }
    } catch {
      /* ignore */
    }
    restored.current = true;
  }, []);
  useEffect(() => {
    if (!restored.current || done) return;
    try {
      if (!service) localStorage.removeItem(DRAFT_KEY);
      else localStorage.setItem(DRAFT_KEY, JSON.stringify({ step, service, city, desc, urgency, name, phone, email, viber, whatsapp, photos }));
    } catch {
      /* ignore */
    }
  }, [step, service, city, desc, urgency, name, phone, email, viber, whatsapp, photos, done]);

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const list = Array.from(files).slice(0, MAX_PHOTOS - photos.length);
    for (const file of list) {
      setUploading((n) => n + 1);
      try {
        const blob = await compressImage(file);
        const fd = new FormData();
        fd.set("file", new File([blob], "slika.jpg", { type: blob.type || "image/jpeg" }));
        fd.set("type", "request");
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
        if (data.ok && data.url) setPhotos((p) => (p.length < MAX_PHOTOS ? [...p, data.url as string] : p));
        else setError(data.error ?? "Slika nije poslata. Probajte drugu.");
      } catch {
        setError("Slika nije poslata. Provjerite internet.");
      } finally {
        setUploading((n) => n - 1);
      }
    }
  }

  function go(next: number) {
    setError(null);
    setStep(next);
    if (next === 2) trackOncePerSession("request_form_step2");
    if (next === 3) trackOncePerSession("request_form_step3");
    requestAnimationFrame(() => {
      const el = topRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      if (top < 60 || top > window.innerHeight * 0.5) {
        window.scrollTo({ top: window.scrollY + top - 80, behavior: "smooth" });
      }
    });
  }

  function pickService(s: string) {
    trackOncePerSession("request_form_viewed");
    trackOncePerSession("request_form_started");
    setService(s);
    go(1);
  }

  async function submit() {
    setError(null);
    if (desc.trim().length < 10) {
      setStep(2);
      setError("Opišite posao u bar jednoj rečenici (najmanje 10 slova).");
      return;
    }
    if (name.trim().length < 2) return setError("Upišite ime.");
    if (phone.replace(/\D/g, "").length < 6) return setError("Upišite broj telefona da vas majstor može pozvati.");
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Email nije ispravan — ispravite ga ili ostavite prazno.");
    setSending(true);
    const firstLine = desc.trim().split(/[.\n]/)[0].slice(0, 70).trim();
    const title = firstLine.length >= 3 ? firstLine : `${label(service)} — ${city}`;
    try {
      const result = await createRequestAction({
        requesterName: name.trim(),
        category: service,
        title,
        description: desc.trim(),
        city,
        requesterPhone: phone.trim(),
        requesterEmail: email.trim(),
        requesterViberPhone: viber ? phone.trim() : "",
        requesterWhatsappPhone: whatsapp ? phone.trim() : "",
        urgency,
        photos,
        locale,
      });
      if (!result.ok) {
        trackOncePerSession("request_submit_failed", { reason: (result.error ?? "").slice(0, 120), source: "home_order" });
        setError(result.error ?? "Slanje nije uspjelo. Pokušajte ponovo.");
        setSending(false);
        return;
      }
      const d = result.data;
      const parts = ["created=1"];
      if (d.handymenNotified > 0) parts.push(`notified=${d.handymenNotified}`);
      const qs = parts.join("&");
      const href = d.guestAccessToken
        ? `/request-access/${encodeURIComponent(d.guestAccessToken)}?${qs}`
        : session?.user?.role === "USER"
          ? `/dashboard/user?created=1&requestId=${encodeURIComponent(d.id)}`
          : `/request/${d.id}?${qs}`;
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      setSending(false);
      setDone({ notified: d.handymenNotified ?? 0, href });
      requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch {
      setError("Slanje nije uspjelo. Provjerite internet i pokušajte ponovo.");
      setSending(false);
    }
  }

  // Prvo usluge sa najviše majstora.
  const sorted = [...ALL_SERVICES].sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0));
  const TOP_SERVICES = sorted.slice(0, TOP_COUNT);
  const MORE_SERVICES = [...sorted.slice(TOP_COUNT), REQUEST_CATEGORY_FALLBACK];

  const renderService = (s: string) => {
    const Icon = TOOL[s] ?? HelpCircle;
    const active = service === s;
    const n = counts[s] ?? 0;
    return (
      <button
        key={s}
        type="button"
        onClick={() => pickService(s)}
        aria-pressed={active}
        className={`group relative flex min-w-0 flex-col items-start overflow-hidden rounded-2xl p-3 text-left transition duration-200 active:scale-[0.97] ${
          active
            ? "bg-brand-navy text-white shadow-[0_14px_30px_-14px_rgba(10,22,40,0.9)]"
            : "bg-gradient-to-br from-white to-slate-50 text-brand-navy shadow-[0_6px_16px_-10px_rgba(15,23,42,0.35)] ring-1 ring-slate-200 hover:-translate-y-0.5 hover:ring-amber-400"
        }`}
      >
        <Icon
          className={`pointer-events-none absolute -bottom-3 -right-3 h-16 w-16 rotate-[-12deg] transition duration-300 ${
            active ? "text-white/10" : "text-slate-900/[0.06] group-hover:text-amber-500/20"
          }`}
          strokeWidth={1.6}
          aria-hidden
        />
        <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-brand-navy">
          {active ? <Check className="h-5 w-5" strokeWidth={3} /> : <Icon className="h-[18px] w-[18px]" strokeWidth={2.3} />}
        </span>
        <span className="relative mt-2 block w-full truncate text-[14px] font-extrabold tracking-tight">{label(s)}</span>
        <span className={`relative mt-0.5 block w-full truncate text-[11.5px] font-medium ${active ? "text-slate-300" : "text-slate-500"}`}>
          {s === REQUEST_CATEGORY_FALLBACK ? "opišite sami" : n > 0 ? majstoraLabel(n) : SERVICE_SUB[s] ?? ""}
        </span>
      </button>
    );
  };

  const ServiceIcon = service ? TOOL[service] ?? HelpCircle : null;

  return (
    <div ref={topRef} className="relative mx-auto w-full max-w-[460px] scroll-mt-24">
      <div className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-amber-400/20 blur-2xl" aria-hidden />
      <div className="relative overflow-hidden rounded-[1.75rem] bg-white text-left text-slate-900 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/20">
        {/* zaglavlje naloga */}
        <div className="bg-blueprint relative px-4 pb-4 pt-4 text-white sm:px-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-brand-navy shadow-[0_8px_20px_-8px_rgba(245,158,11,0.9)]">
              <Wrench className="h-5 w-5" strokeWidth={2.4} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[18px] font-extrabold leading-none tracking-tight">Radni nalog</p>
              <p className="mt-1 text-[12px] font-medium text-slate-300">
                {done ? "Poslat majstorima" : `Korak ${step + 1} od 4 · ${STEPS[step]}`}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
              Besplatno
            </span>
          </div>
          <div className="mt-3.5 grid grid-cols-4 gap-1.5" aria-hidden>
            {STEPS.map((st, i) => (
              <button
                key={st}
                type="button"
                tabIndex={-1}
                onClick={() => i < step && !done && go(i)}
                className={`h-1.5 overflow-hidden rounded-full bg-white/15 ${i < step && !done ? "cursor-pointer" : "cursor-default"}`}
              >
                <span className={`block h-full rounded-full bg-amber-400 transition-all duration-500 ${done || i <= step ? "w-full" : "w-0"}`} />
              </button>
            ))}
          </div>
        </div>
        <div className="hazard-stripes h-1.5" aria-hidden />

        <div className="p-3 sm:p-5">
          {/* izabrano */}
          {step > 0 && !done ? (
            <div className="mb-3 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => go(0)}
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 py-1 pl-1 pr-3 text-xs font-bold text-amber-900 transition hover:bg-amber-200"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-brand-navy">
                  {ServiceIcon ? <ServiceIcon className="h-3.5 w-3.5" strokeWidth={2.5} /> : null}
                </span>
                {label(service)}
              </button>
              {step > 1 && city ? (
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 py-1 pl-1 pr-3 text-xs font-bold text-amber-900 transition hover:bg-amber-200"
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-brand-navy">
                    <MapPin className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
                  </span>
                  {city}
                </button>
              ) : null}
            </div>
          ) : null}

          {done ? (
            <div className="animate-fade-up py-2 text-center">
              <span className="relative mx-auto inline-flex h-16 w-16 items-center justify-center">
                <span className="animate-ping-slow absolute inset-0 rounded-full bg-emerald-400/40" aria-hidden />
                <CheckCircle2 className="relative h-16 w-16 text-emerald-500" strokeWidth={2} aria-hidden />
              </span>
              <p className="mt-3 font-display text-[1.4rem] font-extrabold leading-tight text-brand-navy">Nalog je poslat!</p>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
                {done.notified > 0
                  ? `Nalog je stigao kod ${done.notified} majstora.`
                  : "Majstori za ovu vrstu posla dobijaju vaš nalog."}{" "}
                Majstor će vas pozvati na <span className="font-bold text-brand-navy">{phone}</span> — javite se i na nepoznat broj.
              </p>
              <Link
                href={done.href}
                className="mt-5 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-brand-navy text-[15px] font-extrabold text-white transition hover:bg-[#13233d]"
              >
                Prati svoj nalog <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
              <p className="mt-2 text-xs text-slate-500">Na toj stranici vidite kad majstor preuzme posao.</p>
            </div>
          ) : (
          <div key={step} className="animate-fade-up">
            {step === 0 ? (
              <>
                <p className="font-display text-[1.25rem] font-extrabold leading-tight tracking-tight text-brand-navy">Koji majstor vam treba?</p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">{TOP_SERVICES.map(renderService)}</div>
                <div className={`grid transition-all duration-500 ease-out ${moreServices ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden">
                    <div className="grid grid-cols-2 gap-2 pt-2 sm:grid-cols-3">{MORE_SERVICES.map(renderService)}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMoreServices((v) => !v)}
                  aria-expanded={moreServices}
                  className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 text-sm font-bold text-brand-navy transition hover:border-amber-400 hover:bg-amber-50"
                >
                  {moreServices ? "Prikaži manje" : `Ostale usluge (${MORE_SERVICES.length})`}
                  <ChevronDown className={`h-4 w-4 transition duration-300 ${moreServices ? "rotate-180" : ""}`} aria-hidden />
                </button>
              </>
            ) : null}

            {step === 1 ? (
              <>
                <p className="font-display text-[1.25rem] font-extrabold leading-tight tracking-tight text-brand-navy">Gdje je posao?</p>
                <div className="mt-3 space-y-3">
                  {REGIONS.map((r) => (
                    <div key={r.name}>
                      <p className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-500">
                        <r.icon className="h-3.5 w-3.5 text-amber-600" aria-hidden />
                        {r.name}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {r.cities.map((c) => {
                          const active = city === c;
                          return (
                            <button
                              key={c}
                              type="button"
                              onClick={() => {
                                setCity(c);
                                go(2);
                              }}
                              aria-pressed={active}
                              className={`min-h-[38px] rounded-full px-3.5 text-[13.5px] font-semibold transition active:scale-[0.97] ${
                                active
                                  ? "bg-brand-navy text-white shadow-md"
                                  : "border border-slate-200 bg-white text-slate-800 hover:border-amber-400 hover:bg-amber-50"
                              }`}
                            >
                              {c}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : null}

            {step === 2 ? (
              <>
                <p className="font-display text-[1.25rem] font-extrabold leading-tight tracking-tight text-brand-navy">Šta treba uraditi?</p>
                <div className="relative mt-3">
                  <textarea
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    rows={3}
                    maxLength={2000}
                    placeholder={HINT[service] ?? "Opišite ukratko — šta, koliko, gdje"}
                    className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-[16px] leading-snug text-slate-900 outline-none ring-0 transition placeholder:text-slate-400 focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/40"
                  />
                  <span className={`absolute bottom-2.5 right-3 text-[11px] font-bold ${desc.trim().length >= 10 ? "text-emerald-600" : "text-slate-400"}`}>
                    {desc.trim().length >= 10 ? "✓" : `${desc.trim().length}/10`}
                  </span>
                </div>
                <div className="mt-3">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      void addPhotos(e.target.files);
                      e.target.value = "";
                    }}
                  />
                  <div className="flex gap-2">
                    {photos.map((url) => (
                      <span key={url} className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPhotos((p) => p.filter((x) => x !== url))}
                          aria-label="Ukloni sliku"
                          className="absolute right-0.5 top-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white"
                        >
                          <X className="h-3 w-3" strokeWidth={3} />
                        </button>
                      </span>
                    ))}
                    {Array.from({ length: uploading }).map((_, i) => (
                      <span key={`u${i}`} className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                        <Loader2 className="h-5 w-5 animate-spin text-amber-600" aria-hidden />
                      </span>
                    ))}
                    {photos.length + uploading < MAX_PHOTOS ? (
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className={`inline-flex h-16 items-center gap-2.5 rounded-xl border-2 border-dashed border-slate-300 px-3 text-left transition hover:border-amber-400 hover:bg-amber-50 ${
                          photos.length + uploading === 0 ? "flex-1" : "w-16 justify-center px-0"
                        }`}
                      >
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-brand-navy">
                          <Camera className="h-5 w-5" strokeWidth={2.3} aria-hidden />
                        </span>
                        {photos.length + uploading === 0 ? (
                          <span className="leading-tight">
                            <span className="block text-[13.5px] font-bold text-brand-navy">Slikajte problem</span>
                            <span className="block text-[11.5px] text-slate-500">nije obavezno · majstor bolje procijeni</span>
                          </span>
                        ) : null}
                      </button>
                    ) : null}
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {URGENCY.map((u) => {
                    const active = urgency === u.v;
                    const hot = u.v === "HITNO_DANAS";
                    return (
                      <button
                        key={u.v}
                        type="button"
                        onClick={() => setUrgency(u.v)}
                        aria-pressed={active}
                        className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-2.5 transition active:scale-[0.97] ${
                          active
                            ? hot
                              ? "bg-red-600 text-white shadow-[0_10px_22px_-10px_rgba(220,38,38,0.8)]"
                              : "bg-brand-navy text-white shadow-[0_10px_22px_-10px_rgba(10,22,40,0.8)]"
                            : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <u.icon className={`h-5 w-5 ${active ? (hot ? "text-white" : "text-amber-400") : hot ? "text-red-500" : "text-slate-500"}`} aria-hidden />
                        <span className="text-[13px] font-extrabold leading-tight">{u.label}</span>
                        <span className={`text-[10.5px] font-medium ${active ? "text-white/75" : "text-slate-500"}`}>{u.sub}</span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (desc.trim().length < 10) {
                      setError("Opišite posao u bar jednoj rečenici (najmanje 10 slova).");
                      return;
                    }
                    go(3);
                  }}
                  disabled={uploading > 0}
                  className="mt-4 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-brand-navy text-[15px] font-extrabold text-white transition hover:bg-[#13233d] active:scale-[0.99]"
                >
                  Dalje <ArrowRight className="h-5 w-5" aria-hidden />
                </button>
              </>
            ) : null}

            {step === 3 ? (
              <>
                <p className="font-display text-[1.25rem] font-extrabold leading-tight tracking-tight text-brand-navy">Ko da vas pozove?</p>
                <div className="mt-3 space-y-2">
                  <label className="relative block">
                    <User className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" aria-hidden />
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="given-name"
                      placeholder="Vaše ime"
                      className="h-[54px] w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-[16px] text-slate-900 outline-none ring-0 transition placeholder:text-slate-400 focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/40"
                    />
                  </label>
                  <label className="relative block">
                    <Phone className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" aria-hidden />
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="067 123 456"
                      className="h-[54px] w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-[16px] text-slate-900 outline-none ring-0 transition placeholder:text-slate-400 focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/40"
                    />
                  </label>
                </div>
                <p className="mt-3 text-[12px] font-bold text-slate-600">
                  Na ovom broju imam <span className="font-medium text-slate-400">(nije obavezno)</span>
                </p>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {[
                    { on: viber, set: setViber, label: "Viber", color: "bg-[#7360F2]", ring: "ring-[#7360F2]" },
                    { on: whatsapp, set: setWhatsapp, label: "WhatsApp", color: "bg-[#25D366]", ring: "ring-[#25D366]" },
                  ].map((o) => (
                    <button
                      key={o.label}
                      type="button"
                      onClick={() => o.set(!o.on)}
                      aria-pressed={o.on}
                      className={`flex min-h-[48px] items-center gap-2.5 rounded-2xl border px-3 text-[14px] font-bold transition active:scale-[0.98] ${
                        o.on ? `border-transparent bg-white text-brand-navy ring-2 ${o.ring}` : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-white ${o.on ? o.color : "bg-slate-300"}`}>
                        {o.on ? <Check className="h-4 w-4" strokeWidth={3} /> : <MessageCircle className="h-4 w-4" />}
                      </span>
                      {o.label}
                    </button>
                  ))}
                </div>
                <label className="relative mt-2 block">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" aria-hidden />
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="Email (nije obavezno)"
                    className="h-[54px] w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-[16px] text-slate-900 outline-none ring-0 transition placeholder:text-slate-400 focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/40"
                  />
                </label>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Javimo vam kad se majstor javi. Broj vidi samo majstor koji preuzme vaš posao.
                </p>
                <button
                  type="button"
                  onClick={submit}
                  disabled={sending}
                  className="btn-shine mt-4 flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 px-5 text-base font-extrabold text-brand-navy shadow-[0_16px_34px_-14px_rgba(245,158,11,0.9)] transition hover:brightness-105 disabled:opacity-70"
                >
                  {sending ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}
                  {sending ? "Šaljem nalog…" : "Pošalji nalog majstorima"}
                  {!sending ? <ArrowRight className="h-5 w-5" aria-hidden /> : null}
                </button>
              </>
            ) : null}
          </div>
          )}

          {error ? <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}

          {!done ? (
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
            {step > 0 ? (
              <button type="button" onClick={() => go(step - 1)} className="inline-flex items-center gap-1 font-bold text-slate-600 hover:text-brand-navy">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Nazad
              </button>
            ) : (
              <span className="font-semibold text-slate-500">Bez registracije</span>
            )}
            <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
              <Phone className="h-3.5 w-3.5 text-emerald-600" aria-hidden /> Majstor vas pozove
            </span>
          </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
