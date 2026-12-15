import { Clock3, ShieldCheck, Wallet } from "lucide-react";

const BENEFITS = [
  {
    title: "Štedite vrijeme",
    body: "Ne zovete redom — opišete posao jednom, a majstori se javljaju vama.",
    icon: Clock3,
  },
  {
    title: "Besplatno za vas",
    body: "Slanje zahtjeva ne košta ništa. Cijenu dogovarate direktno sa majstorom.",
    icon: Wallet,
  },
  {
    title: "Pravi majstori",
    body: "Profile pregledamo prije objave. Vidite usluge, gradove, slike radova i ocjene.",
    icon: ShieldCheck,
  },
];

export function WhyMajstorSection() {
  return (
    <section className="py-8 md:py-12">
      <h2 className="text-center font-display text-[1.5rem] font-bold tracking-tight text-slate-900 sm:text-3xl">
        Zašto BrziMajstor.ME?
      </h2>
      <ul className="mx-auto mt-6 grid max-w-5xl gap-3 md:mt-8 md:grid-cols-3 md:gap-4">
        {BENEFITS.map(({ title, body, icon: Icon }) => (
          <li key={title} className="flex items-start gap-3.5 rounded-2xl bg-slate-50 p-4 md:flex-col md:p-5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm ring-1 ring-slate-200">
              <Icon className="h-5 w-5" strokeWidth={2.2} aria-hidden />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[16px] font-bold text-slate-900 md:text-[17px]">{title}</h3>
              <p className="mt-0.5 text-sm leading-relaxed text-slate-600">{body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
