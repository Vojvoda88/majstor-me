import { requireAdminPermission } from "@/lib/admin/auth";
import { AdminRouteLoadError } from "@/lib/admin/admin-ssr-fallback";
import {
  adminPaginationPage,
  firstQueryString,
  prismaErrorCode,
  resolveAdminSearchParams,
} from "@/lib/admin/admin-ssr-params";
import Link from "next/link";
import { prismaWhereAdminHandymanUserBase } from "@/lib/admin/admin-handyman-filters";
import { ADMIN_HANDYMAN_LIST_SELECT } from "@/lib/admin/admin-prisma-selects";
import type { Prisma } from "@prisma/client";
import { CITIES } from "@/lib/constants";
import { ACTIVE_INTERNAL_CATEGORY_NAMES } from "@/lib/categories";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;

type HandymenSnapshot = {
  statusFilter?: string;
  cityFilter?: string;
  searchQ?: string;
  page: number;
};

export default async function AdminHandymenPage({
  searchParams,
}: {
  searchParams:
    | Promise<Record<string, string | string[] | undefined>>
    | Record<string, string | string[] | undefined>;
}) {
  await requireAdminPermission("workers");

  let snapshot: HandymenSnapshot = { page: 1 };

  try {
    const { prisma } = await import("@/lib/db");
    const raw = await resolveAdminSearchParams(searchParams);
    const statusFilter = firstQueryString(raw.status);
    const cityFilter = firstQueryString(raw.city);
    const searchQ = firstQueryString(raw.search)?.trim();
    const categoryFilter = firstQueryString(raw.category)?.trim();
    const { page, skip, take } = adminPaginationPage(firstQueryString(raw.page), PAGE_SIZE);

    snapshot = {
      statusFilter,
      cityFilter,
      searchQ: searchQ || undefined,
      page,
    };

    if (process.env.ADMIN_HANDYMEN_DEBUG === "1") {
      console.warn("[AdminHandymenSSR] start", snapshot);
    }

    const where: Prisma.UserWhereInput = {
      ...prismaWhereAdminHandymanUserBase(),
    };
    if (statusFilter && ["PENDING_REVIEW", "ACTIVE", "SUSPENDED", "BANNED"].includes(statusFilter)) {
      where.handymanProfile = {
        workerStatus: statusFilter as "PENDING_REVIEW" | "ACTIVE" | "SUSPENDED" | "BANNED",
      };
    }
    const profileAnd: Prisma.HandymanProfileWhereInput[] = [];
    if (cityFilter) {
      // Grad iz profila (gdje radi), ili grad naloga.
      where.AND = [{ OR: [{ city: cityFilter }, { handymanProfile: { is: { cities: { has: cityFilter } } } }] }];
    }
    if (categoryFilter) {
      profileAnd.push({ workerCategories: { some: { category: { name: categoryFilter } } } });
    }
    if (profileAnd.length > 0) {
      where.handymanProfile = { is: { ...(where.handymanProfile as Prisma.HandymanProfileWhereInput | undefined), AND: profileAnd } };
    }
    if (searchQ) {
      where.OR = [
        { name: { contains: searchQ, mode: "insensitive" } },
        { phone: { contains: searchQ, mode: "insensitive" } },
        { email: { contains: searchQ, mode: "insensitive" } },
        { handymanProfile: { is: { viberPhone: { contains: searchQ } } } },
        { handymanProfile: { is: { whatsappPhone: { contains: searchQ } } } },
      ];
    }

    const categoryOptions = await prisma.category
      .findMany({ select: { name: true }, orderBy: { name: "asc" } })
      .catch(() => [] as { name: string }[]);

    let handymen;
    let total: number;

    try {
      [handymen, total] = await Promise.all([
        prisma.user.findMany({
          where,
          select: ADMIN_HANDYMAN_LIST_SELECT,
          orderBy: { createdAt: "desc" },
          skip,
          take,
        }),
        prisma.user.count({ where }),
      ]);
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      console.error("[AdminHandymenSSR] prisma.user findMany/count failed", {
        snapshot,
        message: err.message,
        name: err.name,
      });
      throw err;
    }

    const withProfile = handymen.filter((h) => h.handymanProfile);
    const totalPages = Math.ceil(total / PAGE_SIZE) || 1;
    const baseQuery = new URLSearchParams();
    if (statusFilter) baseQuery.set("status", statusFilter);
    if (cityFilter) baseQuery.set("city", cityFilter);
    if (searchQ) baseQuery.set("search", searchQ);
    if (categoryFilter) baseQuery.set("category", categoryFilter);
    const queryStr = baseQuery.toString();
    const pageLink = (p: number) => `/admin/handymen${queryStr ? `?${queryStr}&page=${p}` : `?page=${p}`}`;

    const tabHref = (st?: string) => {
      const q = new URLSearchParams();
      if (st) q.set("status", st);
      if (cityFilter) q.set("city", cityFilter);
      if (searchQ) q.set("search", searchQ);
      if (categoryFilter) q.set("category", categoryFilter);
      return `/admin/handymen${q.toString() ? `?${q}` : ""}`;
    };
    const tabs: { st?: string; label: string }[] = [
      { label: "Svi" },
      { st: "PENDING_REVIEW", label: "Čekaju odobrenje" },
      { st: "ACTIVE", label: "Aktivni" },
      { st: "SUSPENDED", label: "Pauzirani" },
      { st: "BANNED", label: "Zabranjeni" },
    ];
    const activeCats = new Set<string>(ACTIVE_INTERNAL_CATEGORY_NAMES as readonly string[]);
    const catOptions = categoryOptions.map((c) => c.name).filter((n) => activeCats.has(n));

    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-end justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-slate-900">Majstori</h1>
          <span className="text-sm text-slate-500">{total} ukupno</span>
        </div>

        <form method="get" action="/admin/handymen" className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
          {statusFilter ? <input type="hidden" name="status" value={statusFilter} /> : null}
          <input
            type="search"
            name="search"
            defaultValue={searchQ ?? ""}
            placeholder="Traži: ime ili telefon"
            className="col-span-2 h-11 min-w-0 rounded-xl border border-slate-300 bg-white px-4 text-sm outline-none focus:border-slate-900 sm:col-span-1"
          />
          <select name="city" defaultValue={cityFilter ?? ""} className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm">
            <option value="">Svi gradovi</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select name="category" defaultValue={categoryFilter ?? ""} className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm">
            <option value="">Sve usluge</option>
            {catOptions.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <button type="submit" className="col-span-2 h-11 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white sm:col-span-1">Traži</button>
        </form>
        {searchQ || cityFilter || categoryFilter ? (
          <Link href={statusFilter ? `/admin/handymen?status=${statusFilter}` : "/admin/handymen"} className="inline-block text-sm font-semibold text-slate-600 underline">
            Očisti pretragu
          </Link>
        ) : null}

        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {tabs.map((t) => (
            <Link
              key={t.label}
              href={tabHref(t.st)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${(statusFilter ?? undefined) === t.st ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-700 hover:border-slate-400"}`}
            >
              {t.label}
            </Link>
          ))}
        </div>

        <ul className="space-y-2.5">
          {withProfile.map((h) => {
            const hp = h.handymanProfile!;
            const banned = hp.workerStatus === "BANNED" || !!h.bannedAt;
            const paused = !banned && (hp.workerStatus === "SUSPENDED" || !!h.suspendedAt);
            const pending = hp.workerStatus === "PENDING_REVIEW";
            const cats = hp.workerCategories.map((w) => w.category.name);
            const initials = (h.name ?? "M").split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
            return (
              <li key={h.id}>
                <Link
                  href={`/admin/handymen/${h.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-slate-400 hover:shadow-md"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-navy text-base font-extrabold text-amber-400">
                    {initials}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-base font-bold text-slate-900">{h.name}</span>
                      {pending ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">Čeka odobrenje</span> : null}
                      {paused ? <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">Pauziran</span> : null}
                      {banned ? <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-700">Zabranjen</span> : null}
                    </span>
                    <span className="mt-0.5 block text-sm text-slate-600">{h.city ?? hp.cities[0] ?? "bez grada"}</span>
                    <span className="mt-1.5 flex flex-wrap gap-1">
                      {cats.slice(0, 3).map((c) => (
                        <span key={c} className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">{c}</span>
                      ))}
                      {cats.length > 3 ? <span className="px-1 text-[11px] font-bold text-slate-500">+{cats.length - 3}</span> : null}
                      {cats.length === 0 ? <span className="text-[11px] font-semibold text-red-600">bez usluga</span> : null}
                    </span>
                  </span>
                  <span className="shrink-0 text-lg text-slate-400" aria-hidden>›</span>
                </Link>
              </li>
            );
          })}
        </ul>
        {withProfile.length === 0 ? <p className="py-10 text-center text-slate-500">Nema majstora za ovu pretragu.</p> : null}

        {totalPages > 1 ? (
          <div className="flex items-center justify-between pt-1">
            {page > 1 ? (
              <Link href={pageLink(page - 1)} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700">← Prethodna</Link>
            ) : <span />}
            <span className="text-sm text-slate-500">Strana {page} od {totalPages}</span>
            {page < totalPages ? (
              <Link href={pageLink(page + 1)} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700">Sljedeća →</Link>
            ) : <span />}
          </div>
        ) : null}
      </div>
    );
  } catch (err) {
    const e = err instanceof Error ? err : new Error(String(err));
    const code = prismaErrorCode(err);
    console.error("[AdminHandymenSSR] fatal", {
      snapshot,
      message: e.message,
      name: e.name,
      stack: e.stack,
      prismaCode: code,
    });
    return (
      <AdminRouteLoadError
        routeTitle="Majstori"
        cardTitle="Ne možemo učitati listu majstora"
        logPrefix="[AdminHandymenSSR]"
        message={e.message}
        code={code}
        snapshot={snapshot as unknown as Record<string, unknown>}
        resetHref="/admin/handymen"
      />
    );
  }
}
