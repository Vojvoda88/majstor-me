import { requireAdminPermission } from "@/lib/admin/auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { RequestModerationBar } from "./request-moderation-bar";
import { RequestDeleteButton } from "./request-delete-button";
import { AdminGuestAccessPanel } from "@/components/admin/admin-guest-access-panel";
import { RestoreRequestButton } from "./restore-button";
import { AdminRouteLoadError } from "@/lib/admin/admin-ssr-fallback";
import { ADMIN_REQUEST_DETAIL_SELECT } from "@/lib/admin/admin-prisma-selects";
import { logAdminSsrFatal, prismaErrorCode } from "@/lib/admin/admin-ssr-params";
import { hasPermission } from "@/lib/admin/permissions";
import { AdminRequestExtraCategoriesPanel } from "@/components/admin/admin-request-extra-categories-panel";
import { MarkAgreedButton } from "./mark-agreed-button";
import { AdminRequestOutreachPanel } from "@/components/admin/admin-request-outreach-panel";
import { AdminCustomerContactPanel } from "@/components/admin/admin-customer-contact-panel";
import { contactFeedbackUrl, getLatestContactFeedback } from "@/lib/customer-contact-feedback";
import { getOutreachHandymen } from "@/lib/admin/request-outreach";
import { getSiteUrl } from "@/lib/site-url";
import { getMaxUnlocksForCity } from "@/lib/lead-cap";
import {
  canDistributeRequestToHandymen,
  getDistributionBlockMessageSr,
} from "@/lib/request-approval-gates";

function isRemoteImage(src?: string | null): boolean {
  return !!src && /^https?:\/\//i.test(src);
}

export const dynamic = "force-dynamic";

export default async function AdminRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { adminRole } = await requireAdminPermission("requests");

  const { id } = await params;
  const snapshot = { requestId: id };

  const { prisma } = await import("@/lib/db");

  let req;
  try {
    req = await prisma.request.findUnique({
      where: { id },
      select: ADMIN_REQUEST_DETAIL_SELECT,
    });
  } catch (err) {
    logAdminSsrFatal("[AdminRequestDetailSSR]", "request.findUnique", snapshot, err);
    const e = err instanceof Error ? err : new Error(String(err));
    return (
      <AdminRouteLoadError
        routeTitle="Zahtjev"
        cardTitle="Ne možemo učitati detalj zahtjeva"
        logPrefix="[AdminRequestDetailSSR]"
        message={e.message}
        code={prismaErrorCode(err)}
        snapshot={snapshot}
        resetHref="/admin/requests"
        resetLabel="Nazad na listu zahtjeva"
      />
    );
  }

  if (!req) notFound();

  const requesterName = req.requesterName ?? req.user?.name ?? "Guest";
  const canWriteRequests = hasPermission(adminRole, "requests_write");
  const canTrustSafety = hasPermission(adminRole, "trust_safety");
  const canModeratePending = req.adminStatus === "PENDING_REVIEW" || req.adminStatus == null;
  const outreach = await getOutreachHandymen(prisma, {
    id: req.id,
    category: req.category,
    city: req.city,
    extraDistributionCategories: req.extraDistributionCategories,
  }).catch((err) => {
    console.error("[AdminRequestDetailSSR] outreach_failed", err);
    return [];
  });

  const feedbackMap = await getLatestContactFeedback(prisma, { requestIds: [req.id] }).catch(() => new Map());
  const feedback = feedbackMap.get(req.id) ?? null;

  const isPending = canModeratePending && req.adminStatus !== "DELETED";
  const statusInfo = humanStatus(req.adminStatus, req.status, req.contactUnlocks.length);
  const created = new Date(req.createdAt).toLocaleString("sr", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const email = req.requesterEmail ?? req.user?.email ?? null;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href="/admin/requests" className="text-sm font-medium text-[#2563EB] hover:underline">
        ← Svi zahtjevi
      </Link>

      {/* 1. Šta i gdje + status */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusInfo.cls}`}>{statusInfo.label}</span>
          {req.urgency === "HITNO_DANAS" ? (
            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">HITNO</span>
          ) : null}
          <span className="text-xs text-slate-500">{created}</span>
        </div>
        <h1 className="mt-2 text-xl font-extrabold leading-snug text-slate-900 sm:text-2xl">{req.title ?? req.category}</h1>
        <p className="mt-1 text-sm font-semibold text-slate-600">
          {req.category} · {req.city}
          {req.address ? ` · ${req.address}` : ""}
        </p>
        {req.description ? (
          <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-[15px] leading-relaxed text-slate-800">{req.description}</p>
        ) : null}
        {req.photos.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {req.photos.map((url) => (
              <a key={url} href={url} target="_blank" rel="noreferrer" className="relative block h-24 w-24 overflow-hidden rounded-xl border border-slate-200">
                <Image src={url} alt="" width={96} height={96} className="h-full w-full object-cover" unoptimized={isRemoteImage(url)} />
              </a>
            ))}
          </div>
        ) : null}
        <p className="mt-3 text-sm text-slate-600">
          <b className="text-slate-800">{requesterName}</b> · {req.requesterPhone ?? req.user?.phone ?? "bez telefona"}
          {email ? ` · ${email}` : ""}
        </p>
      </section>

      {/* 2. Odluka — odmah na vrhu */}
      {isPending && canWriteRequests ? (
        <RequestModerationBar requestId={req.id} requesterPhone={req.requesterPhone} canTrustSafety={canTrustSafety} />
      ) : null}

      {req.adminStatus === "DELETED" ? <RestoreRequestButton requestId={req.id} /> : null}

      {/* 3. Majstori — kome slati poruku (tek kad je odobren) */}
      {!isPending && req.adminStatus !== "DELETED" && req.adminStatus !== "SPAM" ? (
        <AdminRequestOutreachPanel
          requestId={req.id}
          category={req.category}
          city={req.city}
          title={req.title}
          siteUrl={getSiteUrl()}
          handymen={outreach}
          maxUnlocks={getMaxUnlocksForCity(req.city)}
        />
      ) : null}

      {/* 4. Kupac — poruke kupcu */}
      <AdminCustomerContactPanel
        requestId={req.id}
        customerName={req.requesterName ?? req.user?.name ?? null}
        phone={req.requesterPhone ?? req.user?.phone ?? null}
        viberPhone={req.requesterViberPhone ?? null}
        whatsappPhone={req.requesterWhatsappPhone ?? null}
        title={req.title}
        category={req.category}
        city={req.city}
        unlockedNames={req.contactUnlocks.map((u) => u.handyman?.name?.trim() || "Majstor")}
        feedback={feedback ? { answer: feedback.answer, at: feedback.at.toISOString() } : null}
        feedbackYesUrl={contactFeedbackUrl(req.id, "da")}
        feedbackNoUrl={contactFeedbackUrl(req.id, "ne")}
      />

      {/* 5. Ko je uzeo kontakt */}
      {req.contactUnlocks.length > 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Kontakt uzeli ({req.contactUnlocks.length})</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {req.contactUnlocks.map((u) => (
              <li key={u.id}>
                <Link href={`/admin/handymen/${u.handymanId}`} className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-800 hover:underline">
                  {u.handyman.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* 6. Ostalo — rijetko treba */}
      <details className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <summary className="cursor-pointer list-none text-sm font-bold text-slate-700">
          Ostale opcije <span className="font-normal text-slate-500">(dodatne usluge, posao dogovoren, link za gosta, brisanje)</span>
        </summary>
        <div className="mt-4 space-y-4">
          <div id="admin-extra-distribution">
            <AdminRequestExtraCategoriesPanel
              requestId={req.id}
              primaryCategory={req.category}
              initialExtras={req.extraDistributionCategories}
              canWrite={canWriteRequests}
              canDistribute={canDistributeRequestToHandymen({
                status: req.status,
                adminStatus: req.adminStatus,
                deletedAt: req.deletedAt,
              })}
              distributionBlockMessage={getDistributionBlockMessageSr({
                status: req.status,
                adminStatus: req.adminStatus,
                deletedAt: req.deletedAt,
              })}
            />
          </div>
          <MarkAgreedButton requestId={req.id} currentStatus={req.status} canWriteRequests={canWriteRequests} />
          {!req.userId ? (
            <AdminGuestAccessPanel
              requestId={req.id}
              userId={req.userId}
              hadGuestToken={!!req.guestAccessTokenHash}
              canReissue={canWriteRequests}
            />
          ) : null}
          {req.offers.length > 0 ? (
            <div className="text-sm">
              <b>Ponude ({req.offers.length}):</b>{" "}
              {req.offers.map((o) => o.handyman.name).join(", ")}
            </div>
          ) : null}
          {canWriteRequests && req.adminStatus !== "DELETED" && !isPending ? (
            <RequestDeleteButton requestId={req.id} />
          ) : null}
          <p className="text-xs text-slate-400">ID: {req.id}</p>
        </div>
      </details>
    </div>
  );
}

function humanStatus(adminStatus: string | null, status: string, unlocks: number): { label: string; cls: string } {
  if (adminStatus === "DELETED") return { label: "Odbijen / obrisan", cls: "bg-slate-200 text-slate-700" };
  if (adminStatus === "SPAM") return { label: "Spam", cls: "bg-red-100 text-red-700" };
  if (adminStatus === "PENDING_REVIEW" || adminStatus == null) return { label: "Čeka odobrenje", cls: "bg-amber-100 text-amber-800" };
  if (status === "COMPLETED") return { label: "Posao dogovoren", cls: "bg-emerald-600 text-white" };
  if (adminStatus === "CLOSED" || status === "CANCELLED") return { label: "Zatvoren", cls: "bg-slate-200 text-slate-700" };
  if (unlocks > 0) return { label: `Poslat majstorima · ${unlocks} uzelo kontakt`, cls: "bg-emerald-100 text-emerald-800" };
  return { label: "Poslat majstorima · niko još nije uzeo", cls: "bg-blue-100 text-blue-800" };
}
