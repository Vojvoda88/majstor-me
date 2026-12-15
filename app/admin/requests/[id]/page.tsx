import { requireAdminPermission } from "@/lib/admin/auth";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { RequestDetailActions } from "./request-detail-actions";
import { AdminGuestAccessPanel } from "@/components/admin/admin-guest-access-panel";
import { RestoreRequestButton } from "./restore-button";
import { MarkAsBypassAttemptButton } from "@/components/admin/mark-as-bypass-button";
import { AdminRouteLoadError } from "@/lib/admin/admin-ssr-fallback";
import { ADMIN_REQUEST_DETAIL_SELECT } from "@/lib/admin/admin-prisma-selects";
import { logAdminSsrFatal, prismaErrorCode } from "@/lib/admin/admin-ssr-params";
import { hasPermission } from "@/lib/admin/permissions";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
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

const ADMIN_STATUS_LABELS: Record<string, string> = {
  PENDING_REVIEW: "Na čekanju",
  DISTRIBUTED: "Distribuiran",
  HAS_OFFERS: "Ima ponude",
  CONTACT_UNLOCKED: "Kontakt otključan",
  CLOSED: "Zatvoren",
  SPAM: "Spam",
  DELETED: "Obrisan",
};

const STATUS_LABELS: Record<string, string> = {
  OPEN: "Otvoren",
  IN_PROGRESS: "U toku",
  COMPLETED: "Završen",
  CANCELLED: "Otkazan",
};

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

  return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Link href="/admin/requests" className="text-sm font-medium text-[#2563EB] hover:underline">
            ← Nazad na listu zahtjeva
          </Link>
          <AdminPageHeader
            title={req.title ?? req.category}
            description={`${req.category} – ${req.city}`}
            meta={`ID: ${req.id.slice(0, 8)} · Datum: ${new Date(req.createdAt).toLocaleString("sr")}`}
          />
        </div>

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

        <AdminRequestOutreachPanel
          requestId={req.id}
          category={req.category}
          city={req.city}
          title={req.title}
          siteUrl={getSiteUrl()}
          handymen={outreach}
          maxUnlocks={getMaxUnlocksForCity(req.city)}
        />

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

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Korisnik (admin vidi sve)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <strong>Ime:</strong> {requesterName}
              </p>
              <p>
                <strong>Telefon:</strong> {req.requesterPhone ?? req.user?.phone ?? "-"}
              </p>
              <p>
                <strong>Email:</strong> {req.requesterEmail ?? req.user?.email ?? "-"}
              </p>
              <p>
                <strong>Grad:</strong> {req.city}
              </p>
              <p>
                <strong>Adresa:</strong> {req.address ?? "-"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Zahtjev</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <strong>Admin status:</strong>{" "}
                <Badge variant="outline">{ADMIN_STATUS_LABELS[req.adminStatus ?? ""] ?? req.adminStatus ?? "–"}</Badge>
              </p>
              <p>
                <strong>Status:</strong> <Badge>{STATUS_LABELS[req.status] ?? req.status}</Badge>
              </p>
              <p>
                <strong>Datum:</strong> {new Date(req.createdAt).toLocaleString("sr")}
              </p>
              <p>
                <strong>Broj ponuda:</strong> {req.offers.length}
              </p>
              <p>
                <strong>Broj otključanja:</strong> {req.contactUnlocks.length}
              </p>
            </CardContent>
          </Card>
        </div>

        {!req.userId && (
          <AdminGuestAccessPanel
            requestId={req.id}
            userId={req.userId}
            hadGuestToken={!!req.guestAccessTokenHash}
            canReissue={canWriteRequests}
          />
        )}

        <Card>
          <CardHeader>
            <CardTitle>Opis</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{req.description}</p>
          </CardContent>
        </Card>

        {canModeratePending && canWriteRequests && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Anti-bypass</CardTitle>
              <p className="text-sm text-[#64748B]">
                Ako zahtjev sadrži kontakt u slikama ili opisu (zaobilazi unlock), označite ga.
              </p>
            </CardHeader>
            <CardContent>
              <MarkAsBypassAttemptButton requestId={req.id} canMark />
            </CardContent>
          </Card>
        )}

        {req.photos.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Slike</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {req.photos.map((url) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer" className="relative block h-24 w-24">
                    <Image
                      src={url}
                      alt=""
                      width={96}
                      height={96}
                      className="rounded object-cover"
                      unoptimized={isRemoteImage(url)}
                    />
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Ponude ({req.offers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {req.offers.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/handymen/${o.handymanId}`} className="hover:underline">
                    {o.handyman.name}
                  </Link>
                  <span className="ml-2 text-[#64748B]">{o.status}</span>
                </li>
              ))}
            </ul>
            {req.offers.length === 0 && <p className="text-[#64748B]">Nema ponuda</p>}
          </CardContent>
        </Card>

        {req.adminStatus === "DELETED" && <RestoreRequestButton requestId={req.id} />}

        {canModeratePending && (
          <RequestDetailActions
            requestId={req.id}
            requesterPhone={req.requesterPhone}
            adminStatus={req.adminStatus}
            canWriteRequests={canWriteRequests}
            canTrustSafety={canTrustSafety}
          />
        )}

        <Card>
          <CardHeader>
            <CardTitle>Ko je otključao kontakt</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {req.contactUnlocks.map((u) => (
                <li key={u.id}>
                  <Link href={`/admin/handymen/${u.handymanId}`} className="hover:underline">
                    {u.handyman.name}
                  </Link>
                </li>
              ))}
            </ul>
            {req.contactUnlocks.length === 0 && <p className="text-[#64748B]">Niko</p>}
          </CardContent>
        </Card>
      </div>
  );
}
