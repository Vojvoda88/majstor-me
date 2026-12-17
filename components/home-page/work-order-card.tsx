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
  BadgeEuro,
  ShieldCheck,
  UserCheck,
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
  "Klima servis": "Servis i montaža klima",
};
const label = (s: string) => SERVICE_LABEL[s] ?? s;
/** Kratko: šta taj majstor radi. */
const SERVICE_SUB: Record<string, string> = {
  Vodoinstalater: "cijevi, slavine, bojler",
  Električar: "struja, svjetla",
  "Klima servis": "servis, montaža",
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

/** Najčešći poslovi po usluzi — kupac dodirne umjesto da kuca. */
const QUICK: Record<string, string[]> = {
  Vodoinstalater: ["Curi voda", "Začepljen odvod", "Bojler", "Slavina / sifon", "WC šolja / vodokotlić", "Nova instalacija"],
  Električar: ["Nestala struja", "Utičnica / prekidač", "Rasvjeta / lusteri", "Osigurači / tabla", "Nova instalacija"],
  "Klima servis": ["Servis i čišćenje klime", "Montaža nove klime", "Punjenje freona", "Klima ne hladi / ne grije", "Demontaža klime"],
  Moler: ["Krečenje sobe", "Krečenje stana", "Gletovanje", "Krečenje lokala", "Fasadna boja"],
  Keramičar: ["Pločice u kupatilu", "Pločice u kuhinji", "Podne pločice", "Popravka / fugovanje"],
  Čišćenje: ["Čišćenje stana", "Generalno čišćenje", "Poslije renoviranja", "Čišćenje lokala", "Pranje prozora"],
  Stolar: ["Kuhinja po mjeri", "Plakar / ormar", "Popravka namještaja", "Montaža namještaja", "Vrata"],
  "PVC stolarija": ["Novi prozori", "Nova vrata", "Popravka / štelovanje", "Roletne / komarnici"],
  Bravar: ["Ograda / kapija", "Promjena brave", "Gelenderi", "Metalna konstrukcija", "Zavarivanje"],
  Gipsar: ["Spušteni plafon", "Pregradni zid", "Popravka gipsa", "Rasvjeta u plafonu"],
  "Fasade / izolacija": ["Fasada kuće", "Izolacija zida", "Hidroizolacija krova / terase", "Popravka fasade"],
  "Grubi građevinski radovi": ["Zidanje", "Betoniranje", "Rušenje / štemovanje", "Temelji / ploča"],
  Selidbe: ["Selidba stana", "Prevoz namještaja", "Odvoz šuta / stvari", "Nošenje na sprat"],
  "Dvorište / bašta": ["Košenje trave", "Orezivanje / sječa", "Uređenje dvorišta", "Čišćenje placa"],
  "Sitni kućni poslovi": ["Montaža namještaja", "Kačenje (TV, police, slike)", "Sitne popravke", "Zamjena sijalica / sitnice"],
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

/** Boja ikonice po zanatu — da se usluge razlikuju na prvi pogled. */
const TINT: Record<string, string> = {
  Električar: "bg-brand-navy text-amber-400",
  Moler: "bg-brand-navy text-amber-400",
  "Sitni kućni poslovi": "bg-brand-navy text-amber-400",
  Vodoinstalater: "bg-brand-navy text-amber-400",
  "Fasade / izolacija": "bg-brand-navy text-amber-400",
  Keramičar: "bg-brand-navy text-amber-400",
  Gipsar: "bg-brand-navy text-amber-400",
  Stolar: "bg-brand-navy text-amber-400",
  "Dvorište / bašta": "bg-brand-navy text-amber-400",
  "Grubi građevinski radovi": "bg-brand-navy text-amber-400",
  Selidbe: "bg-brand-navy text-amber-400",
  "Klima servis": "bg-brand-navy text-amber-400",
  Čišćenje: "bg-brand-navy text-amber-400",
  Bravar: "bg-brand-navy text-amber-400",
  "PVC stolarija": "bg-brand-navy text-amber-400",
  [REQUEST_CATEGORY_FALLBACK]: "bg-brand-navy text-amber-400",
};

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
  const [viberNum, setViberNum] = useState("");
  const [waNum, setWaNum] = useState("");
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

  function toggleQuick(q: string) {
    setError(null);
    setDesc((d) => {
      const parts = d.split(",").map((x) => x.trim()).filter(Boolean);
      const has = parts.some((x) => x.toLowerCase() === q.toLowerCase());
      const next = has ? parts.filter((x) => x.toLowerCase() !== q.toLowerCase()) : [...parts, q];
      return next.join(", ");
    });
  }

  async function submit() {
    setError(null);
    if (desc.trim().length < 3) {
      setStep(2);
      setError("Izaberite posao gore ili ga ukratko opišite.");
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
        description: desc.trim().length >= 10 ? desc.trim() : `${desc.trim()} — ${label(service)}`,
        city,
        requesterPhone: phone.trim(),
        requesterEmail: email.trim(),
        requesterViberPhone: viber ? viberNum.trim() || phone.trim() : "",
        requesterWhatsappPhone: whatsapp ? waNum.trim() || phone.trim() : "",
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
    const slug = SLUG_BY_INTERNAL[s];
    const active = service === s;
    const n = counts[s] ?? 0;
    return (
      <button
        key={s}
        type="button"
        onClick={() => pickService(s)}
        aria-pressed={active}
        className={`group relative flex aspect-[5/4] min-w-0 flex-col justify-end overflow-hidden rounded-xl text-left transition duration-200 active:scale-[0.97] ${
          active ? "ring-2 ring-amber-400 ring-offset-2 ring-offset-[#0d1828]" : "ring-1 ring-white/10 hover:ring-amber-400/70"
        }`}
      >
        {slug ? (
          <Image
            src={getCategoryImageUrl(slug)}
            alt=""
            fill
            sizes="(max-width: 640px) 45vw, 150px"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="bg-blueprint absolute inset-0" />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-[#0a1322] via-[#0a1322]/70 to-[#0a1322]/10" aria-hidden />
        <span
          className={`absolute left-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-md shadow-md ${
            active ? "bg-amber-400 text-[#0a1322]" : "bg-[#0a1322]/80 text-amber-400 ring-1 ring-amber-400/40 backdrop-blur-sm"
          }`}
        >
          {active ? <Check className="h-4 w-4" strokeWidth={3} /> : <Icon className="h-4 w-4" strokeWidth={2.3} />}
        </span>
        <span className="relative block px-2.5 pb-2.5">
          <span className="block line-clamp-2 text-[15px] font-extrabold leading-tight text-white">{label(s)}</span>
          <span className="mt-0.5 block truncate text-[12px] font-semibold text-amber-300/90">
            {s === REQUEST_CATEGORY_FALLBACK ? "opišite sami" : n > 0 ? majstoraLabel(n) : SERVICE_SUB[s] ?? ""}
          </span>
        </span>
      </button>
    );
  };

  const ServiceIcon = service ? TOOL[service] ?? HelpCircle : null;
  const heading = "font-display text-[22px] font-extrabold leading-[1.15] tracking-tight text-white";
  const field =
    "h-[52px] w-full rounded-lg border border-white/15 bg-white/[0.06] text-[16px] text-white outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:bg-white/[0.09] focus:ring-4 focus:ring-amber-400/15";
  const primaryBtn =
    "mt-4 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-lg bg-amber-400 text-[16px] font-extrabold text-[#0a1322] transition hover:bg-amber-300 active:scale-[0.99] disabled:opacity-60";
  const chip =
    "inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.06] py-1 pl-1.5 pr-3 text-[13px] font-semibold text-slate-100 transition hover:border-amber-400/60";

  return (
    <div ref={topRef} className="relative mx-auto w-full max-w-[460px] scroll-mt-24">
      <div className="relative overflow-hidden rounded-xl bg-[#0d1828] text-left text-white shadow-[0_30px_70px_-24px_rgba(0,0,0,0.85)] ring-1 ring-white/10">
        <div className="hazard-stripes h-2" aria-hidden />
        <div className="bg-blueprint pointer-events-none absolute inset-x-0 top-2 h-40 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />

        {/* vrh naloga */}
        <div className="relative px-4 pt-4 sm:px-6 sm:pt-5">
          <div className="flex items-center justify-between gap-3">
            {step > 0 && !done ? (
              <button
                type="button"
                onClick={() => go(step - 1)}
                className="-ml-1.5 inline-flex h-9 items-center gap-1 rounded-md px-1.5 text-[14px] font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden /> Nazad
              </button>
            ) : (
              <span className="inline-flex items-center gap-2 font-mono text-[12px] font-bold uppercase tracking-[0.18em] text-amber-400">
                <Wrench className="h-4 w-4" strokeWidth={2.4} aria-hidden />
                Radni nalog
              </span>
            )}
            <span className="rounded border border-dashed border-amber-400/50 px-2 py-0.5 font-mono text-[12px] font-bold tabular-nums text-amber-300">
              {done ? "POSLATO" : `${step + 1}/4`}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-1.5" aria-hidden>
            {STEPS.map((st, i) => (
              <span key={st} className="h-1.5 overflow-hidden rounded-sm bg-white/10">
                <span
                  className={`block h-full transition-all duration-500 ${done ? "w-full bg-emerald-400" : i <= step ? "w-full bg-amber-400" : "w-0"}`}
                />
              </span>
            ))}
          </div>
        </div>

        <div className="relative px-4 pb-4 pt-4 sm:px-6 sm:pb-6">
          {/* izabrano */}
          {step > 0 && !done ? (
            <div className="mb-3 flex flex-wrap gap-1.5">
              <button type="button" onClick={() => go(0)} className={chip}>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-amber-400 text-[#0a1322]">
                  {ServiceIcon ? <ServiceIcon className="h-3.5 w-3.5" strokeWidth={2.4} /> : null}
                </span>
                {label(service)}
              </button>
              {step > 1 && city ? (
                <button type="button" onClick={() => go(1)} className={chip}>
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-amber-400 text-[#0a1322]">
                    <MapPin className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden />
                  </span>
                  {city}
                </button>
              ) : null}
            </div>
          ) : null}

          {done ? (
            <div className="py-3 text-center">
              <span className="relative mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-400/15 ring-1 ring-emerald-400/40">
                <CheckCircle2 className="h-10 w-10 text-emerald-400" strokeWidth={2.2} aria-hidden />
              </span>
              <p className={`mt-4 ${heading}`}>Nalog je poslat</p>
              <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-slate-300">
                {done.notified > 0 ? `Stigao je kod ${done.notified} majstora.` : "Majstori za ovaj posao dobijaju vaš nalog."} Majstor će vas
                pozvati na <span className="font-semibold text-white">{phone}</span> — javite se i na nepoznat broj.
              </p>
              <Link href={done.href} className={primaryBtn}>
                Prati svoj nalog <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
              <p className="mt-2 text-[12px] text-slate-400">Tu vidite kad majstor preuzme posao.</p>
            </div>
          ) : (
            <div key={step} className="animate-fade-up">
              {step === 0 ? (
                <>
                  <p className={heading}>Koji majstor vam treba?</p>
                  <p className="mt-1 text-[14px] text-slate-400">Izaberite uslugu — ostalo traje minut.</p>
                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">{TOP_SERVICES.map(renderService)}</div>
                  {moreServices ? (
                    <div className="animate-fade-up grid grid-cols-2 gap-2.5 pt-2.5 sm:grid-cols-3">{MORE_SERVICES.map(renderService)}</div>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setMoreServices((v) => !v)}
                    aria-expanded={moreServices}
                    className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-white/20 text-[15px] font-semibold text-slate-200 transition hover:border-amber-400 hover:text-amber-300"
                  >
                    {moreServices ? "Prikaži manje" : `Sve usluge (još ${MORE_SERVICES.length})`}
                    <ChevronDown className={`h-4 w-4 transition duration-300 ${moreServices ? "rotate-180" : ""}`} aria-hidden />
                  </button>
                </>
              ) : null}

              {step === 1 ? (
                <>
                  <p className={heading}>Gdje je posao?</p>
                  <div className="mt-4 space-y-4">
                    {REGIONS.map((r) => (
                      <div key={r.name}>
                        <p className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-amber-400/90">
                          <r.icon className="h-3.5 w-3.5" aria-hidden />
                          {r.name}
                        </p>
                        <div className="flex flex-wrap gap-2">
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
                                className={`min-h-[40px] rounded-md border px-3.5 text-[14px] font-semibold transition active:scale-[0.97] ${
                                  active
                                    ? "border-amber-400 bg-amber-400 text-[#0a1322]"
                                    : "border-white/15 bg-white/[0.06] text-slate-100 hover:border-amber-400/70"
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
                  <p className={heading}>Šta treba uraditi?</p>
                  {QUICK[service]?.length ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {QUICK[service].map((q) => {
                        const on = desc.split(",").some((x) => x.trim().toLowerCase() === q.toLowerCase());
                        return (
                          <button
                            key={q}
                            type="button"
                            onClick={() => toggleQuick(q)}
                            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-[14px] font-semibold transition ${on ? "border-amber-400 bg-amber-400 text-brand-navy" : "border-white/15 bg-white/5 text-white hover:border-amber-400/60"}`}
                          >
                            {on ? <Check className="h-4 w-4" strokeWidth={3} /> : null}
                            {q}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                  <div className="relative mt-3">
                    <textarea
                      value={desc}
                      onChange={(e) => setDesc(e.target.value)}
                      rows={3}
                      maxLength={2000}
                      placeholder={QUICK[service]?.length ? "Dodajte detalje ako želite (nije obavezno)" : HINT[service] ?? "Opišite ukratko — šta, koliko, gdje"}
                      className={`${field} h-auto resize-none px-4 py-3 leading-snug`}
                    />
                  </div>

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
                  <div className="mt-2.5 flex gap-2">
                    {photos.map((url) => (
                      <span key={url} className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-white/5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPhotos((p) => p.filter((x) => x !== url))}
                          aria-label="Ukloni sliku"
                          className="absolute right-1 top-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white"
                        >
                          <X className="h-3 w-3" strokeWidth={3} />
                        </button>
                      </span>
                    ))}
                    {Array.from({ length: uploading }).map((_, i) => (
                      <span key={`u${i}`} className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5">
                        <Loader2 className="h-5 w-5 animate-spin text-amber-400" aria-hidden />
                      </span>
                    ))}
                    {photos.length + uploading < MAX_PHOTOS ? (
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className={`inline-flex h-16 items-center gap-3 rounded-lg border border-dashed border-white/25 px-3.5 text-left transition hover:border-amber-400 hover:bg-white/5 ${
                          photos.length + uploading === 0 ? "flex-1" : "w-16 justify-center px-0"
                        }`}
                      >
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-amber-400 text-[#0a1322]">
                          <Camera className="h-5 w-5" strokeWidth={2.2} aria-hidden />
                        </span>
                        {photos.length + uploading === 0 ? (
                          <span className="leading-tight">
                            <span className="block text-[14px] font-semibold text-white">Slikajte problem</span>
                            <span className="block text-[12px] text-slate-400">nije obavezno, ali pomaže majstoru</span>
                          </span>
                        ) : null}
                      </button>
                    ) : null}
                  </div>

                  <p className="mt-4 text-[14px] font-semibold text-slate-200">Kada vam treba?</p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {URGENCY.map((u) => {
                      const active = urgency === u.v;
                      const hot = u.v === "HITNO_DANAS";
                      return (
                        <button
                          key={u.v}
                          type="button"
                          onClick={() => setUrgency(u.v)}
                          aria-pressed={active}
                          className={`flex flex-col items-center justify-center gap-1 rounded-lg border px-1 py-2.5 transition active:scale-[0.97] ${
                            active
                              ? hot
                                ? "border-red-500 bg-red-500 text-white"
                                : "border-amber-400 bg-amber-400 text-[#0a1322]"
                              : "border-white/15 bg-white/[0.06] text-slate-200 hover:border-white/30"
                          }`}
                        >
                          <u.icon className={`h-5 w-5 ${active ? "" : hot ? "text-red-400" : "text-amber-400"}`} aria-hidden />
                          <span className="text-[13.5px] font-bold leading-tight">{u.label}</span>
                          <span className={`text-[11px] ${active ? "opacity-80" : "text-slate-400"}`}>{u.sub}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (desc.trim().length < 3) {
                        setError("Izaberite posao gore ili ga ukratko opišite.");
                        return;
                      }
                      go(3);
                    }}
                    disabled={uploading > 0}
                    className={primaryBtn}
                  >
                    Dalje <ArrowRight className="h-5 w-5" aria-hidden />
                  </button>
                </>
              ) : null}

              {step === 3 ? (
                <>
                  <p className={heading}>Ko da vas pozove?</p>
                  <div className="mt-4 space-y-2.5">
                    <label className="relative block">
                      <User className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-amber-400/80" aria-hidden />
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoComplete="given-name"
                        placeholder="Vaše ime"
                        className={`${field} pl-11 pr-4`}
                      />
                    </label>
                    <label className="relative block">
                      <Phone className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-amber-400/80" aria-hidden />
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="Broj telefona, npr. 067 123 456"
                        className={`${field} pl-11 pr-4`}
                      />
                    </label>
                  </div>

                  <p className="mt-4 text-[14px] font-semibold text-slate-200">
                    Na ovom broju imam <span className="font-normal text-slate-500">· nije obavezno</span>
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {[
                      { on: viber, set: setViber, label: "Viber", dot: "bg-[#7360F2]", sel: "border-[#8f7ff7] bg-[#7360F2]/20" },
                      { on: whatsapp, set: setWhatsapp, label: "WhatsApp", dot: "bg-[#25D366]", sel: "border-[#25D366] bg-[#25D366]/15" },
                    ].map((o) => (
                      <button
                        key={o.label}
                        type="button"
                        onClick={() => o.set(!o.on)}
                        aria-pressed={o.on}
                        className={`flex min-h-[48px] min-w-0 items-center justify-between gap-1.5 rounded-lg border px-2.5 text-[14.5px] font-semibold text-white transition active:scale-[0.98] ${
                          o.on ? o.sel : "border-white/15 bg-white/[0.06] hover:border-white/30"
                        }`}
                      >
                        <span className="inline-flex min-w-0 items-center gap-2">
                          <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white ${o.dot}`}>
                            <MessageCircle className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden />
                          </span>
                          {o.label}
                        </span>
                        <span
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition ${
                            o.on ? `border-transparent ${o.dot} text-white` : "border-white/30"
                          }`}
                        >
                          {o.on ? <Check className="h-3 w-3" strokeWidth={3.5} /> : null}
                        </span>
                      </button>
                    ))}
                  </div>
                  {viber || whatsapp ? (
                    <div className="mt-2 space-y-2">
                      {viber ? (
                        <input
                          value={viberNum}
                          onChange={(e) => setViberNum(e.target.value)}
                          type="tel"
                          inputMode="tel"
                          placeholder="Drugi Viber broj (ako nije isti)"
                          className={`${field} h-[46px] px-4 text-[14px]`}
                        />
                      ) : null}
                      {whatsapp ? (
                        <input
                          value={waNum}
                          onChange={(e) => setWaNum(e.target.value)}
                          type="tel"
                          inputMode="tel"
                          placeholder="Drugi WhatsApp broj (ako nije isti)"
                          className={`${field} h-[46px] px-4 text-[14px]`}
                        />
                      ) : null}
                    </div>
                  ) : null}
                  <label className="relative mt-2.5 block">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-amber-400/80" aria-hidden />
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="Email (nije obavezno)"
                      className={`${field} pl-11 pr-4`}
                    />
                  </label>
                  <p className="mt-2.5 flex items-start gap-2 text-[12.5px] leading-relaxed text-slate-400">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
                    Broj vidi samo majstor koji preuzme posao. Na email vam javimo kad se majstor javi.
                  </p>
                  <button type="button" onClick={submit} disabled={sending} className={`${primaryBtn} btn-shine min-h-[56px]`}>
                    {sending ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}
                    {sending ? "Šaljem nalog…" : "Pošalji nalog majstorima"}
                    {!sending ? <ArrowRight className="h-5 w-5" aria-hidden /> : null}
                  </button>
                </>
              ) : null}
            </div>
          )}

          {error ? <p className="mt-3 rounded-lg border border-red-400/40 bg-red-500/15 px-3 py-2 text-[14px] font-medium text-red-200">{error}</p> : null}
        </div>

        {!done ? (
          <div className="relative grid grid-cols-3 border-t border-white/10 bg-black/20 px-2 py-3 text-center text-[11.5px] font-semibold text-slate-300">
            <span className="inline-flex flex-col items-center gap-1">
              <BadgeEuro className="h-4 w-4 text-amber-400" aria-hidden /> Besplatno
            </span>
            <span className="inline-flex flex-col items-center gap-1 border-x border-white/10">
              <UserCheck className="h-4 w-4 text-amber-400" aria-hidden /> Bez registracije
            </span>
            <span className="inline-flex flex-col items-center gap-1">
              <Phone className="h-4 w-4 text-amber-400" aria-hidden /> Majstor vas zove
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
