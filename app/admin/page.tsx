import { AdminPushEntryCard } from "@/components/admin/admin-push-entry-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AdminDashboardData } from "@/lib/admin-dashboard-metrics";
import { getCachedAdminDashboardData } from "@/lib/admin-dashboard-metrics";
import Link from "next/link";
import { requireAdminPermission } from "@/lib/admin/auth";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

/** KPI iz keša (60s); layout je force-dynamic zbog auth — ova stranica koristi Data Cache za metrike. */
export const revalidate = 60;

export default async function AdminDashboardPage() {
  await requireAdminPermission("dashboard");

  const emptyData: AdminDashboardData = {
    requestsToday: 0,
    requestsWeek: 0,
    handymenToday: 0,
    handymenActive: 0,
    offersCount: 0,
    contactUnlocksCount: 0,
    reportsPending: 0,
    creditsToday: 0,
    creditsWeek: 0,
    creditsMonth: 0,
    requestsByDay: [],
  };

  let data: AdminDashboardData = emptyData;
  try {
    data = await getCachedAdminDashboardData();
  } catch (dataErr) {
    console.error("[AdminDashboard] Data load error:", dataErr);
    if (process.env.NODE_ENV === "development") throw dataErr;
  }

  const {
    requestsToday,
    requestsWeek,
    handymenToday,
    handymenActive,
    offersCount,
    contactUnlocksCount,
    reportsPending,
    requestsByDay,
  } = data;

  // Zahtjevi zadnjih 14 dana kojima još niko nije otvorio kontakt — tu admin šalje majstorima sa svog broja.
  const { prisma } = await import("@/lib/db");
  const unanswered = await prisma.request
    .findMany({
      where: {
        deletedAt: null,
        status: "OPEN",
        createdAt: { gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
        contactUnlocks: { none: {} },
      },
      select: { id: true, title: true, category: true, city: true, createdAt: true, urgency: true },
      orderBy: { createdAt: "desc" },
      take: 20,
    })
    .catch(() => []);

  // Kupci koji su rekli da im se majstor nije javio (zadnjih 14 dana) — posljednji odgovor = „ne“.
  const { getLatestContactFeedback } = await import("@/lib/customer-contact-feedback");
  const feedbackMap = await getLatestContactFeedback(prisma, { days: 14 }).catch(
    () => new Map<string, { answer: "da" | "ne"; at: Date }>()
  );
  const noAnswerIds = Array.from(feedbackMap.entries() as Iterable<[string, { answer: string }]>)
    .filter(([, f]) => f.answer === "ne")
    .map(([id]) => id);
  const notCalled = noAnswerIds.length
    ? await prisma.request
        .findMany({
          where: { id: { in: noAnswerIds }, deletedAt: null },
          select: { id: true, title: true, category: true, city: true, requesterName: true, requesterPhone: true },
          take: 20,
        })
        .catch(() => [])
    : [];

  const requestsByDaySafe = Array.isArray(requestsByDay) ? requestsByDay : [];
  const maxBar = Math.max(1, ...requestsByDaySafe.map((d) => d.count));

  const statCards = [
    { label: "Novi zahtjevi danas", value: requestsToday, href: "/admin/requests" },
    { label: "Novi zahtjevi ove sedmice", value: requestsWeek, href: "/admin/requests" },
    { label: "Novi majstori danas", value: handymenToday, href: "/admin/handymen", sub: "profili reg. danas, bez test emaila" },
    {
      label: "Aktivni majstori",
      value: handymenActive,
      href: "/admin/handymen?status=ACTIVE",
      sub: "ACTIVE + javno vidljivi (nije demo)",
    },
    { label: "Poslane ponude", value: offersCount, href: "/admin/offers" },
    { label: "Otključanja kontakta", value: contactUnlocksCount, href: "/admin/credits" },
    { label: "Prijave na čekanju", value: reportsPending, href: "/admin/moderation" },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <AdminPageHeader
        title="Početak"
        description="Pregled platforme i ključnih metrika"
      />

      <section className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">Zahtjevi bez odgovora ({unanswered.length})</h2>
          <span className="text-xs text-slate-500">zadnjih 14 dana, niko nije uzeo kontakt</span>
        </div>
        {unanswered.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">Svaki zahtjev ima bar jednog majstora. 👍</p>
        ) : (
          <ul className="mt-3 divide-y divide-amber-100">
            {unanswered.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">{r.title ?? r.category}</p>
                  <p className="text-xs text-slate-600">
                    {r.category} · {r.city} · {new Date(r.createdAt).toLocaleString("sr-Latn-ME", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                    {r.urgency === "HITNO_DANAS" ? " · HITNO" : ""}
                  </p>
                </div>
                <Link href={`/admin/requests/${r.id}`} className="inline-flex h-10 items-center rounded-xl bg-[#2563EB] px-4 text-sm font-bold text-white">
                  Pošalji majstorima
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {notCalled.length > 0 ? (
        <section className="rounded-2xl border border-red-200 bg-red-50/60 p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">Kupci kojima se niko nije javio ({notCalled.length})</h2>
            <span className="text-xs text-slate-500">kupac kliknuo „Nije se javio“, zadnjih 14 dana</span>
          </div>
          <ul className="mt-3 divide-y divide-red-100">
            {notCalled.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">{r.title ?? r.category}</p>
                  <p className="text-xs text-slate-600">
                    {r.category} · {r.city}
                    {r.requesterName ? ` · ${r.requesterName}` : ""}
                    {r.requesterPhone ? ` · ${r.requesterPhone}` : ""}
                  </p>
                </div>
                <Link href={`/admin/requests/${r.id}`} className="inline-flex h-10 items-center rounded-xl bg-red-600 px-4 text-sm font-bold text-white">
                  Riješi
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <AdminPushEntryCard />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const card = (
            <Card className="h-full rounded-2xl border-slate-200/90 shadow-sm transition-shadow hover:shadow-md">
              <CardHeader className="pb-1 sm:pb-2">
                <CardTitle className="text-xs font-medium text-[#64748B] sm:text-sm">{stat.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-[#0F172A] sm:text-2xl">{stat.value}</p>
                {stat.sub && <p className="mt-0.5 text-[11px] text-[#94A3B8] sm:text-xs">{stat.sub}</p>}
              </CardContent>
            </Card>
          );
          return stat.href ? (
            <Link key={stat.label} href={stat.href}>
              {card}
            </Link>
          ) : (
            <div key={stat.label}>{card}</div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-1">
        <Card className="rounded-2xl border-slate-200/90 shadow-sm">
          <CardHeader>
            <CardTitle>Zahtjevi po danu (7 dana)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-24 items-end justify-between gap-1 sm:gap-2">
              {requestsByDaySafe.map((d) => (
                <div key={d.label} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full max-w-12 rounded-t bg-[#2563EB]"
                    style={{ height: `${(d.count / maxBar) * 80}%`, minHeight: d.count > 0 ? 4 : 0 }}
                  />
                  <span className="text-xs text-[#64748B]">{d.label}</span>
                  <span className="text-xs font-medium">{d.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
