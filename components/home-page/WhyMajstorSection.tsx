import { Clock3, ShieldCheck, Wallet, HardHat } from "lucide-react";
import { Reveal } from "./reveal";

const BENEFITS = [
  {
    title: "Štedite vrijeme",
    body: "Ne tražite brojeve i ne zovete redom. Opišete posao jednom — majstori se javljaju vama.",
    icon: Clock3,
  },
  {
    title: "Besplatno za vas",
    body: "Slanje zahtjeva ne košta ništa. Cijenu i termin dogovarate direktno sa majstorom.",
    icon: Wallet,
  },
  {
    title: "Provjereni profili",
    body: "Profile pregledamo prije objave. Vidite usluge, gradove, slike radova i ocjene drugih.",
    icon: ShieldCheck,
  },
];

export function WhyMajstorSection({
  handymenCount,
  categoriesCount,
  citiesCount,
}: {
  handymenCount: number;
  categoriesCount: number;
  citiesCount: number;
}) {
  const roundedHandymen = handymenCount >= 20 ? `${Math.floor(handymenCount / 10) * 10}+` : String(handymenCount);
  const stats = [
    { value: roundedHandymen, label: "majstora na platformi" },
    { value: String(categoriesCount), label: "vrsta usluga" },
    { value: `${citiesCount}`, label: "gradova u Crnoj Gori" },
    { value: "0 €", label: "za slanje zahtjeva" },
  ];

  return (
    <section className="relative py-12 md:py-24">
      <div className="grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
        <Reveal>
          <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-amber-600">
            <HardHat className="h-4 w-4" aria-hidden />
            Zašto mi
          </p>
          <h2 className="mt-3 font-display text-[2rem] font-bold leading-[1.1] tracking-tight text-brand-navy sm:text-5xl">
            Pravi majstor,{" "}
            <span className="relative whitespace-nowrap">
              bez muke
              <svg className="absolute -bottom-2 left-0 h-3 w-full text-amber-400" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden>
                <path d="M2 9 C 50 2, 150 2, 198 8" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" />
              </svg>
            </span>
            .
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-slate-600 sm:text-lg">
            BrziMajstor.ME spaja ljude kojima treba posao sa majstorima širom Crne Gore — brzo, besplatno i bez
            posrednika.
          </p>
        </Reveal>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 90}>
              <div className="relative h-full overflow-hidden rounded-2xl bg-brand-navy p-5 text-white shadow-[0_22px_50px_-28px_rgba(10,22,40,0.85)] sm:p-6">
                <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-amber-400/15 blur-xl" aria-hidden />
                <p className="font-display text-3xl font-extrabold tracking-tight text-amber-400 sm:text-4xl">{s.value}</p>
                <p className="mt-1 text-[13px] font-semibold leading-snug text-slate-300 sm:text-sm">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <ul className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-5">
        {BENEFITS.map(({ title, body, icon: Icon }, i) => (
          <Reveal as="li" key={title} delay={i * 110}>
            <div className="group h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_14px_40px_-26px_rgba(10,22,40,0.35)] transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-[0_24px_50px_-26px_rgba(245,158,11,0.45)] md:p-7">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700 transition group-hover:bg-amber-400 group-hover:text-brand-navy">
                <Icon className="h-6 w-6" strokeWidth={2.1} aria-hidden />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-brand-navy md:text-xl">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 md:text-[15px]">{body}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
