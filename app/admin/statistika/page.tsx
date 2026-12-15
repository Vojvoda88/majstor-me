import Link from "next/link";
import { requireAdminPermission } from "@/lib/admin/auth";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export const dynamic = "force-dynamic";

const PERIODS = [
  { days: 1, label: "Danas (24h)" },
  { days: 7, label: "7 dana" },
  { days: 30, label: "30 dana" },
  { days: 90, label: "90 dana" },
] as const;

type Row = { key: string | null; n: bigint | number };
type DayRow = { day: string; visits: bigint | number; form: bigint | number; step3: bigint | number };

const num = (v: bigint | number | null | undefined) => Number(v ?? 0);

function pct(part: number, whole: number): string {
  if (!whole) return "—";
  return `${Math.round((part / whole) * 100)}%`;
}

export default async function AdminStatistikaPage({
  searchParams,
}: {
  searchParams: Promise<{ dana?: string }>;
}) {
  await requireAdminPermission("dashboard");
  const params = await searchParams;
  const days = PERIODS.find((p) => String(p.days) === params.dana)?.days ?? 7;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const { prisma } = await import("@/lib/db");

  const [eventRows, uniqueRows, requestsTotal, requestsGuests, unlocks, newHandymen, refRows, deviceRows, landingRows, dayRows] =
    await Promise.all([
      prisma.$queryRaw<Row[]>`
        SELECT event AS key, COUNT(*) AS n FROM funnel_events
        WHERE created_at >= ${since} GROUP BY event`,
      prisma.$queryRaw<Row[]>`
        SELECT 'u' AS key, COUNT(DISTINCT metadata->>'vid') AS n FROM funnel_events
        WHERE event = 'site_visit' AND created_at >= ${since}`,
      prisma.request.count({ where: { createdAt: { gte: since }, deletedAt: null } }),
      prisma.request.count({ where: { createdAt: { gte: since }, deletedAt: null, userId: null } }),
      prisma.requestContactUnlock.count({ where: { createdAt: { gte: since } } }),
      prisma.user.count({ where: { role: "HANDYMAN", createdAt: { gte: since } } }),
      prisma.$queryRaw<Row[]>`
        SELECT metadata->>'ref' AS key, COUNT(*) AS n FROM funnel_events
        WHERE event = 'site_visit' AND created_at >= ${since}
        GROUP BY 1 ORDER BY 2 DESC LIMIT 8`,
      prisma.$queryRaw<Row[]>`
        SELECT metadata->>'device' AS key, COUNT(*) AS n FROM funnel_events
        WHERE event = 'site_visit' AND created_at >= ${since}
        GROUP BY 1 ORDER BY 2 DESC`,
      prisma.$queryRaw<Row[]>`
        SELECT metadata->>'landing' AS key, COUNT(*) AS n FROM funnel_events
        WHERE event = 'site_visit' AND created_at >= ${since}
        GROUP BY 1 ORDER BY 2 DESC LIMIT 8`,
      prisma.$queryRaw<DayRow[]>`
        SELECT to_char((created_at AT TIME ZONE 'Europe/Podgorica')::date, 'DD.MM.') AS day,
          COUNT(*) FILTER (WHERE event = 'site_visit') AS visits,
          COUNT(*) FILTER (WHERE event = 'request_form_viewed') AS form,
          COUNT(*) FILTER (WHERE event = 'request_form_step3') AS step3
        FROM funnel_events
        WHERE created_at >= ${new Date(Date.now() - Math.min(days, 30) * 24 * 60 * 60 * 1000)}
        GROUP BY (created_at AT TIME ZONE 'Europe/Podgorica')::date
        ORDER BY (created_at AT TIME ZONE 'Europe/Podgorica')::date DESC`,
    ]);

  const ev = new Map(eventRows.map((r) => [r.key ?? "", num(r.n)]));
  const visits = ev.get("site_visit") ?? 0;
  const unique = num(uniqueRows[0]?.n);
  const formViewed = ev.get("request_form_viewed") ?? 0;
  const started = ev.get("request_form_started") ?? 0;
  const step2 = ev.get("request_form_step2") ?? 0;
  const step3 = ev.get("request_form_step3") ?? 0;
  const failed = ev.get("request_submit_failed") ?? 0;
  const leadViews = ev.get("lead_viewed_by_handyman") ?? 0;
  const customersNotified = ev.get("customer_notified_contact_taken") ?? 0;
  const feedbackRows = await prisma.$queryRaw<Row[]>`
    SELECT metadata->>answer AS key, COUNT(DISTINCT metadata->>requestId) AS n FROM funnel_events
    WHERE event = customer_contact_feedback AND created_at >= ${since}
    GROUP BY 1`.catch(() => [] as Row[]);
  const fb = new Map(feedbackRows.map((r) => [r.key ?? "", num(r.n)]));
  const feedbackYes = fb.get("da") ?? 0;
  const feedbackNo = fb.get("ne") ?? 0;

  const funnel = [
    { label: "Ušli na sajt", value: visits, hint: `${unique} različitih uređaja` },
    { label: "Otvorili formular", value: formViewed },
    { label: "Počeli da pišu", value: started },
    { label: "Došli do koraka 2 (grad)", value: step2 },
    { label: "Došli do koraka 3 (kontakt)", value: step3 },
    { label: "Poslali zahtjev", value: requestsTotal, hint: `${requestsGuests} bez naloga` },
  ];
  const top = Math.max(1, ...funnel.map((f) => f.value));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Statistika"
        description="Koliko ljudi ulazi, otvara formular i šalje zahtjev — i šta rade majstori."
        meta="Posjete se broje jednom po sesiji pregledača (bez botova i admina)."
      />

      <div className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <Link
            key={p.days}
            href={`/admin/statistika?dana=${p.days}`}
            className={`rounded-full border px-4 py-2 text-sm font-semibold ${
              p.days === days ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-700"
            }`}
          >
            {p.label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: "Posjete", value: visits },
          { label: "Poslatih zahtjeva", value: requestsTotal },
          { label: "Otvorenih kontakata", value: unlocks },
          { label: "Novih majstora", value: newHandymen },
          { label: "Kupcu javljeno da majstor zove", value: customersNotified },
          { label: "Kupac: majstor se javio ✓", value: feedbackYes },
          { label: "Kupac: niko se nije javio ✗", value: feedbackNo },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{k.label}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-slate-900">{k.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
        <h2 className="text-lg font-bold text-slate-900">Put kupca</h2>
        <p className="mt-1 text-sm text-slate-500">Procenat je u odnosu na prethodni korak.</p>
        <ul className="mt-4 space-y-3">
          {funnel.map((f, i) => (
            <li key={f.label}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-semibold text-slate-800">{f.label}</span>
                <span className="tabular-nums text-slate-700">
                  <strong className="text-slate-900">{f.value}</strong>
                  {i > 0 && <span className="ml-2 text-xs text-slate-500">{pct(f.value, funnel[i - 1].value)}</span>}
                </span>
              </div>
              <div className="mt-1 h-3 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-blue-600" style={{ width: `${(f.value / top) * 100}%` }} />
              </div>
              {f.hint && <p className="mt-0.5 text-xs text-slate-500">{f.hint}</p>}
            </li>
          ))}
        </ul>
        {failed > 0 && (
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            {failed} put(a) slanje nije uspjelo (greška ili neispravan unos).
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
        <h2 className="text-lg font-bold text-slate-900">Majstori</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 text-sm md:grid-cols-3">
          <p>Pregleda zahtjeva: <strong>{leadViews}</strong></p>
          <p>Otvorenih kontakata: <strong>{unlocks}</strong></p>
          <p>Novih registracija: <strong>{newHandymen}</strong></p>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { title: "Odakle dolaze", rows: refRows },
          { title: "Uređaj", rows: deviceRows.map((r) => ({ ...r, key: r.key === "mobile" ? "Telefon" : r.key === "desktop" ? "Računar" : r.key })) },
          { title: "Prva stranica", rows: landingRows },
        ].map((b) => (
          <section key={b.title} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="font-bold text-slate-900">{b.title}</h3>
            {b.rows.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">Još nema podataka.</p>
            ) : (
              <ul className="mt-2 space-y-1 text-sm">
                {b.rows.map((r) => (
                  <li key={r.key ?? "?"} className="flex justify-between gap-2">
                    <span className="truncate text-slate-700">{r.key ?? "nepoznato"}</span>
                    <strong className="tabular-nums">{num(r.n)}</strong>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
        <h2 className="text-lg font-bold text-slate-900">Po danima</h2>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="py-2">Dan</th>
              <th className="py-2 text-right">Posjete</th>
              <th className="py-2 text-right">Formular</th>
              <th className="py-2 text-right">Korak 3</th>
            </tr>
          </thead>
          <tbody>
            {dayRows.map((d) => (
              <tr key={d.day} className="border-b last:border-0">
                <td className="py-2">{d.day}</td>
                <td className="py-2 text-right tabular-nums">{num(d.visits)}</td>
                <td className="py-2 text-right tabular-nums">{num(d.form)}</td>
                <td className="py-2 text-right tabular-nums">{num(d.step3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-slate-500">
          Praćenje posjeta i koraka formulara počelo je 15.12.2026 — raniji dani imaju samo zahtjeve i majstore.
        </p>
      </section>
    </div>
  );
}
