import { requireAdminPermission } from "@/lib/admin/auth";
import { AdminRouteLoadError } from "@/lib/admin/admin-ssr-fallback";
import {
  adminPaginationPage,
  firstQueryString,
  prismaErrorCode,
  resolveAdminSearchParams,
} from "@/lib/admin/admin-ssr-params";
import Link from "next/link";
import { Suspense } from "react";
import { PeriodSelect } from "./period-select";
import { ADMIN_REQUEST_LIST_SELECT } from "@/lib/admin/admin-prisma-selects";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;

const VIEWS = [
  { key: "sve", label: "Svi" },
  { key: "ceka", label: "Čekaju odobrenje" },
  { key: "bez", label: "Niko se nije javio" },
  { key: "uzeti", label: "Majstor uzeo" },
  { key: "dogovoreni", label: "Dogovoreni" },
  { key: "otpad", label: "Spam i odbijeni" },
] as const;
type View = (typeof VIEWS)[number]["key"];

function rowStatus(adminStatus: string | null, status: string, unlocks: number): { label: string; cls: string } {
  if (adminStatus === "DELETED") return { label: "Odbijen", cls: "bg-slate-200 text-slate-700" };
  if (adminStatus === "SPAM") return { label: "Spam", cls: "bg-red-100 text-red-700" };
  if (adminStatus === "PENDING_REVIEW" || adminStatus == null) return { label: "Čeka odobrenje", cls: "bg-amber-100 text-amber-800" };
  if (status === "COMPLETED") return { label: "Dogovoren", cls: "bg-emerald-600 text-white" };
  if (adminStatus === "CLOSED" || status === "CANCELLED") return { label: "Zatvoren", cls: "bg-slate-200 text-slate-700" };
  if (unlocks > 0) return { label: `${unlocks} ${unlocks === 1 ? "majstor uzeo" : "majstora uzela"}`, cls: "bg-emerald-100 text-emerald-800" };
  return { label: "Niko se nije javio", cls: "bg-blue-100 text-blue-800" };
}
const SORT_VALUES = ["createdAt_desc", "createdAt_asc"] as const;
type RequestSort = (typeof SORT_VALUES)[number];
const REQUEST_STATUS_VALUES = ["OPEN", "IN_PROGRESS", "COMPLETED", "CANCELLED"] as const;
const REQUEST_ADMIN_STATUS_VALUES = [
  "PENDING_REVIEW",
  "DISTRIBUTED",
  "HAS_OFFERS",
  "CONTACT_UNLOCKED",
  "CLOSED",
  "SPAM",
  "DELETED",
] as const;
type RequestStatusValue = (typeof REQUEST_STATUS_VALUES)[number];
type RequestAdminStatusValue = (typeof REQUEST_ADMIN_STATUS_VALUES)[number];

type AdminRequestsSnapshot = {
  statusFilter?: string;
  adminStatusFilter?: string;
  cityFilter?: string;
  categoryFilter?: string;
  searchQ?: string;
  sort: RequestSort;
  page: number;
};

function buildRequestsQuery(params: {
  status?: string;
  adminStatus?: string;
  city?: string;
  category?: string;
  search?: string;
  sort?: string;
  page?: number;
}) {
  const q = new URLSearchParams();
  if (params.status) q.set("status", params.status);
  if (params.adminStatus) q.set("adminStatus", params.adminStatus);
  if (params.city) q.set("city", params.city);
  if (params.category) q.set("category", params.category);
  if (params.search) q.set("search", params.search);
  if (params.sort && params.sort !== "createdAt_desc") q.set("sort", params.sort);
  if (params.page && params.page > 1) q.set("page", String(params.page));
  return q.toString();
}

export default async function AdminRequestsPage({
  searchParams,
}: {
  searchParams:
    | Promise<Record<string, string | string[] | undefined>>
    | Record<string, string | string[] | undefined>;
}) {
  await requireAdminPermission("requests");

  let snapshot: AdminRequestsSnapshot = { page: 1, sort: "createdAt_desc" };

  try {
    const { prisma } = await import("@/lib/db");

    const raw = await resolveAdminSearchParams(searchParams);
    const statusFilter = firstQueryString(raw.status);
    const adminStatusFilter = firstQueryString(raw.adminStatus);
    const cityFilter = firstQueryString(raw.city);
    const categoryFilter = firstQueryString(raw.category);
    const searchQ = firstQueryString(raw.search)?.trim();
    const periodRaw = firstQueryString(raw.period) ?? "";
    const period = ["danas", "2d", "7d", "30d"].includes(periodRaw) ? periodRaw : "";
    const viewRaw = firstQueryString(raw.view);
    const view: View = (VIEWS.map((v) => v.key) as string[]).includes(viewRaw ?? "") ? (viewRaw as View) : "sve";
    const sortRaw = firstQueryString(raw.sort);
    const sort: RequestSort =
      sortRaw && (SORT_VALUES as readonly string[]).includes(sortRaw) ? (sortRaw as RequestSort) : "createdAt_desc";
    const { page, skip, take } = adminPaginationPage(firstQueryString(raw.page), PAGE_SIZE);

    snapshot = {
      statusFilter,
      adminStatusFilter,
      cityFilter,
      categoryFilter,
      searchQ: searchQ || undefined,
      sort,
      page,
    };

    if (process.env.ADMIN_REQUESTS_DEBUG === "1") {
      console.warn("[AdminRequestsSSR] start", snapshot);
    }

    const where: Prisma.RequestWhereInput = {};
    if (statusFilter && (REQUEST_STATUS_VALUES as readonly string[]).includes(statusFilter)) {
      where.status = statusFilter as RequestStatusValue;
    }
    if (
      adminStatusFilter &&
      (REQUEST_ADMIN_STATUS_VALUES as readonly string[]).includes(adminStatusFilter)
    ) {
      where.adminStatus = adminStatusFilter as RequestAdminStatusValue;
    }
    if (cityFilter) where.city = cityFilter;
    if (categoryFilter) where.category = categoryFilter;
    if (searchQ) {
      where.OR = [
        { requesterName: { contains: searchQ, mode: "insensitive" } },
        { requesterPhone: { contains: searchQ, mode: "insensitive" } },
        { requesterEmail: { contains: searchQ, mode: "insensitive" } },
        { user: { name: { contains: searchQ, mode: "insensitive" } } },
        { title: { contains: searchQ, mode: "insensitive" } },
      ];
    }
    const and: Prisma.RequestWhereInput[] = [];
    if (view === "ceka") and.push({ OR: [{ adminStatus: "PENDING_REVIEW" }, { adminStatus: null }] });
    if (view === "bez")
      and.push({
        adminStatus: { notIn: ["PENDING_REVIEW", "SPAM", "DELETED"] },
        status: "OPEN",
        contactUnlocks: { none: {} },
      });
    if (view === "uzeti") and.push({ contactUnlocks: { some: {} }, adminStatus: { notIn: ["SPAM", "DELETED"] } });
    if (view === "dogovoreni") and.push({ status: "COMPLETED" });
    if (view === "otpad") and.push({ adminStatus: { in: ["SPAM", "DELETED"] } });
    if (view === "sve" && !adminStatusFilter) and.push({ OR: [{ adminStatus: null }, { adminStatus: { notIn: ["SPAM", "DELETED"] } }] });
    if (period) {
      const now = new Date();
      // "Danas" = od ponoći po crnogorskom vremenu.
      const since =
        period === "danas"
          ? (() => {
              const tz = "Europe/Podgorica";
              const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(now);
              const off =
                new Date(now.toLocaleString("en-US", { timeZone: tz })).getTime() -
                new Date(now.toLocaleString("en-US", { timeZone: "UTC" })).getTime();
              return new Date(new Date(`${ymd}T00:00:00Z`).getTime() - off);
            })()
          : new Date(now.getTime() - { "2d": 2, "7d": 7, "30d": 30 }[period as "2d" | "7d" | "30d"] * 24 * 60 * 60 * 1000);
      and.push({ createdAt: { gte: since } });
    }
    if (and.length) where.AND = and;

    if (adminStatusFilter !== "DELETED" && view !== "otpad") {
      where.deletedAt = null;
    }

    const orderBy: Prisma.RequestOrderByWithRelationInput =
      sort === "createdAt_asc" ? { createdAt: "asc" } : { createdAt: "desc" };

    let requests;
    let total: number;

    try {
      [requests, total] = await Promise.all([
        prisma.request.findMany({
          where,
          select: ADMIN_REQUEST_LIST_SELECT,
          orderBy,
          skip,
          take,
        }),
        prisma.request.count({ where }),
      ]);
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      console.error("[AdminRequestsSSR] prisma.request findMany/count failed", {
        snapshot,
        message: err.message,
        name: err.name,
      });
      throw err;
    }

    const totalPages = Math.ceil(total / PAGE_SIZE) || 1;
    const queryStr = buildRequestsQuery({
      status: statusFilter,
      adminStatus: adminStatusFilter,
      city: cityFilter,
      category: categoryFilter,
      search: searchQ,
      sort,
    });
    const pageLink = (p: number) => `/admin/requests${queryStr ? `?${queryStr}&page=${p}` : `?page=${p}`}`;

    const viewHref = (v: View) => {
      const q = new URLSearchParams();
      if (v !== "sve") q.set("view", v);
      if (searchQ) q.set("search", searchQ);
      if (period) q.set("period", period);
      return `/admin/requests${q.toString() ? `?${q}` : ""}`;
    };
    const pageHref = (p: number) => {
      const q = new URLSearchParams();
      if (view !== "sve") q.set("view", view);
      if (searchQ) q.set("search", searchQ);
      if (period) q.set("period", period);
      if (p > 1) q.set("page", String(p));
      return `/admin/requests${q.toString() ? `?${q}` : ""}`;
    };

    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-end justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-slate-900">Zahtjevi</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500">{total}</span>
            <Suspense fallback={null}>
              <PeriodSelect value={period} />
            </Suspense>
          </div>
        </div>

        <form action="/admin/requests" className="flex gap-2">
          {view !== "sve" ? <input type="hidden" name="view" value={view} /> : null}
          {period ? <input type="hidden" name="period" value={period} /> : null}
          <input
            name="search"
            defaultValue={searchQ ?? ""}
            placeholder="Traži: ime, telefon ili naslov"
            className="h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm outline-none focus:border-slate-900"
          />
          <button type="submit" className="h-11 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white">
            Traži
          </button>
        </form>

        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {VIEWS.map((v) => (
            <Link
              key={v.key}
              href={viewHref(v.key)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${view === v.key ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-700 hover:border-slate-400"}`}
            >
              {v.label}
            </Link>
          ))}
        </div>

        <ul className="space-y-2.5">
          {requests.map((r) => {
            const st = rowStatus(r.adminStatus, r.status, r._count.contactUnlocks);
            return (
              <li key={r.id}>
                <Link
                  href={`/admin/requests/${r.id}`}
                  className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-400 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-slate-900">{r.title ?? (r.description ?? "").slice(0, 60)}</p>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {r.category === "Ne vidim svoju uslugu" ? "Druga usluga" : r.category} · <b className="text-slate-800">{r.city}</b>
                      </p>
                    </div>
                    <span className="shrink-0 text-lg text-slate-400" aria-hidden>›</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                    <span className={`rounded-full px-2.5 py-1 font-bold ${st.cls}`}>{st.label}</span>
                    {r.urgency === "HITNO_DANAS" ? <span className="rounded-full bg-red-100 px-2.5 py-1 font-bold text-red-700">HITNO</span> : null}
                    <span className="text-slate-500">
                      {r.requesterName ?? r.user?.name ?? "Gost"} ·{" "}
                      {new Date(r.createdAt).toLocaleString("sr", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        {requests.length === 0 ? <p className="py-10 text-center text-slate-500">Nema zahtjeva ovdje.</p> : null}

        {totalPages > 1 ? (
          <div className="flex items-center justify-between pt-1">
            {page > 1 ? (
              <Link href={pageHref(page - 1)} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700">← Novije</Link>
            ) : <span />}
            <span className="text-sm text-slate-500">Strana {page} od {totalPages}</span>
            {page < totalPages ? (
              <Link href={pageHref(page + 1)} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700">Starije →</Link>
            ) : <span />}
          </div>
        ) : null}
      </div>
    );
  } catch (err) {
    const e = err instanceof Error ? err : new Error(String(err));
    const prismaCode = prismaErrorCode(err);
    console.error("[AdminRequestsSSR] fatal", {
      snapshot,
      message: e.message,
      name: e.name,
      stack: e.stack,
      prismaCode,
    });
    return (
      <AdminRouteLoadError
        routeTitle="Zahtjevi"
        cardTitle="Ne možemo učitati listu zahtjeva"
        logPrefix="[AdminRequestsSSR]"
        message={e.message}
        code={prismaCode}
        snapshot={snapshot as unknown as Record<string, unknown>}
        resetHref="/admin/requests"
      />
    );
  }
}
