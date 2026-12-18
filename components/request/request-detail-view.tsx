import Link from "next/link";
import Image from "next/image";
import type { Session } from "next-auth";
import {
  getCreditsRequiredForLead,
  isCreditsRequired,
  hasEnoughCreditsForUnlock,
} from "@/lib/credits";
import { getCreditsBreakdown } from "@/lib/lead-tier";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OfferCard } from "@/components/lists/offer-card";
import { RequestDetailClient } from "@/app/[locale]/request/[id]/request-detail-client";
import { SendOfferForm } from "@/components/forms/send-offer-form";
import { CancelRequestButton } from "@/components/request/cancel-request-button";
import { RequestSuccessBanner } from "@/components/request/request-success-banner";
import { RequestChatPanel } from "@/components/chat/request-chat-panel";
import { InviteHandymanForm } from "@/components/invite/invite-handyman-form";
import { UnlockContactButton } from "@/components/request/unlock-contact-button";
import { HandymanPushNotificationsCard } from "@/components/handyman/push-notifications-card";
import { getMaxUnlocksForCity } from "@/lib/lead-cap";
import { LeadPriceBreakdown } from "@/components/request/lead-price-breakdown";
import { UrgencyBadge } from "@/components/request/urgency-badge";
import { MapPin, Calendar, User, MessageCircle, MessageCircleMore } from "lucide-react";
import { trackFunnelEvent } from "@/lib/funnel-events";
import type { RequestDetailPayload } from "@/lib/requests/request-detail-include";
import { viberHref, whatsappHref } from "@/lib/contact-links";
import { HandymanQuickMessage } from "@/components/request/handyman-quick-message";
import { getSiteUrl } from "@/lib/site-url";
import { RequestOwnerFollowUp } from "@/components/user/request-owner-follow-up";
import { shouldShowOwnerFollowUp } from "@/lib/request-follow-up";
import { headers } from "next/headers";
import { LOCALE_HEADER, normalizeLocale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/messages";
import { contactFeedbackUrl } from "@/lib/customer-contact-feedback";
import { PhoneCall } from "lucide-react";

function isRemoteImage(src?: string | null): boolean {
  return !!src && /^https?:\/\//i.test(src);
}

function getFirstName(fullName: string | null | undefined): string {
  if (!fullName?.trim()) return "-";
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

export async function RequestDetailView({
  req,
  session,
  isOwner,
  guestAccessTokenPlain,
  isGuestAccessRoute,
}: {
  req: RequestDetailPayload;
  session: Session | null;
  isOwner: boolean;
  /** Plain token samo za guest vlasnika (accept ponude). */
  guestAccessTokenPlain?: string | null;
  /** Pristup preko /request-access/[token] — jači copy za success banner. */
  isGuestAccessRoute?: boolean;
}) {
  const locale = normalizeLocale(headers().get(LOCALE_HEADER));
  const { prisma } = await import("@/lib/db");
  const id = req.id;
  const fullRequesterName = req.user?.name ?? req.requesterName ?? "Korisnik";
  const handymanUnlocked =
    session?.user?.role === "HANDYMAN" && req.contactUnlocks.some((u) => u.handymanId === session.user.id);
  const requesterName = isOwner || handymanUnlocked ? fullRequesterName : getFirstName(fullRequesterName);
  const isRequesterVerified = req.user?.emailVerified != null || req.user?.phoneVerified != null;
  const leadInput = {
    urgency: req.urgency,
    photos: req.photos,
    description: req.description,
    emailVerified: req.user?.emailVerified != null,
    phoneVerified: req.user?.phoneVerified != null,
  };
  const creditsRequired = getCreditsRequiredForLead(leadInput);
  const creditsBreakdown = getCreditsBreakdown(leadInput);
  const acceptedOffer = req.offers.find((o) => o.status === "ACCEPTED");

  const creditsOn = isCreditsRequired();
  const maxUnlocks = getMaxUnlocksForCity(req.city);
  const unlockCount = req.contactUnlocks.length;
  const leadFull = !handymanUnlocked && unlockCount >= maxUnlocks;

  let insufficientCredits = false;
  if (session?.user?.role === "HANDYMAN" && !handymanUnlocked && isCreditsRequired()) {
    const { ok } = await hasEnoughCreditsForUnlock(prisma, session.user.id, creditsRequired);
    insufficientCredits = !ok;
  }

  if (session?.user?.role === "HANDYMAN" && !isOwner) {
    void trackFunnelEvent(prisma, "lead_viewed_by_handyman", { requestId: id }, session.user.id);
  }
  if (insufficientCredits) {
    void trackFunnelEvent(
      prisma,
      "insufficient_credits_seen",
      { requestId: id, creditsRequired },
      session?.user?.id ?? null
    );
  }

  const backHref =
    session?.user?.role === "USER"
      ? "/dashboard/user"
      : session?.user?.role === "HANDYMAN"
        ? "/dashboard/handyman"
        : "/";

  return (
    <>
      <Link href={backHref} className="mb-6 inline-flex text-sm font-medium text-[#64748B] hover:text-[#0F172A]">
        ← {t(locale, "requestDetail.back", "Nazad")}
      </Link>

      {isOwner && (
        <RequestSuccessBanner
          adminStatus={req.adminStatus}
          urgency={req.urgency}
          guestTracking={!!(!req.userId && (guestAccessTokenPlain || isGuestAccessRoute))}
        />
      )}

      {isOwner && !req.deletedAt && (req.status === "OPEN" || req.status === "IN_PROGRESS") && (
        <div className="mb-4 rounded-2xl border border-blue-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-start gap-3">
            <PhoneCall className="mt-0.5 h-6 w-6 shrink-0 text-blue-600" aria-hidden />
            <div className="min-w-0 flex-1">
              {req.contactUnlocks.length === 0 ? (
                <>
                  <h3 className="text-base font-semibold text-slate-900">Čekamo da se majstor javi</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    Kada majstor preuzme vaš kontakt, pojaviće se ovdje i pozvaće vas na broj koji ste ostavili.
                  </p>
                </>
              ) : (
                <>
                  <h3 className="text-base font-semibold text-slate-900">
                    {req.contactUnlocks.length === 1
                      ? "Majstor je preuzeo vaš kontakt"
                      : `${req.contactUnlocks.length} majstora je preuzelo vaš kontakt`}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    Javiće vam se na broj koji ste ostavili — poziv može stići sa nepoznatog broja.
                  </p>
                  <ul className="mt-3 space-y-2">
                    {req.contactUnlocks.map((u) => (
                      <li key={u.handymanId}>
                        <Link
                          href={`/handyman/${u.handymanId}`}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-900 hover:border-blue-300 hover:bg-blue-50/50"
                        >
                          <span className="truncate">{u.handyman?.name?.trim() || "Majstor"}</span>
                          <span className="shrink-0 text-xs font-bold text-blue-700">Profil →</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-sm font-semibold text-slate-800">Da li vam se majstor javio?</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <a
                      href={contactFeedbackUrl(req.id, "da", false)}
                      className="inline-flex h-11 items-center rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white hover:bg-emerald-700"
                    >
                      Javio mi se ✓
                    </a>
                    <a
                      href={contactFeedbackUrl(req.id, "ne", false)}
                      className="inline-flex h-11 items-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 hover:bg-slate-50"
                    >
                      Još niko
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {isOwner &&
        shouldShowOwnerFollowUp({
          status: req.status,
          adminStatus: req.adminStatus,
          deletedAt: req.deletedAt,
          createdAt: req.createdAt,
        }) && (
          <div className="mb-4 overflow-hidden rounded-xl border border-amber-200/80 shadow-sm">
            <RequestOwnerFollowUp
              requestId={req.id}
              variant={req.status === "IN_PROGRESS" ? "in_progress" : "open_resolved_elsewhere"}
              guestAccessToken={!req.userId ? guestAccessTokenPlain ?? undefined : undefined}
              offers={req.offers.map((o) => ({
                id: o.id,
                status: o.status,
                handymanName: o.handyman.name ?? "Majstor",
              }))}
            />
          </div>
        )}

      <Card className="rounded-xl bg-white shadow-sm transition hover:shadow-md">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-[#0F172A] sm:text-2xl">{req.title ?? req.category}</CardTitle>
          <p className="text-sm text-[#64748B]">{req.category}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge
              variant={
                req.status === "COMPLETED" ? "success" : req.status === "CANCELLED" ? "secondary" : "default"
              }
              className={req.status === "IN_PROGRESS" ? "border-blue-200 bg-blue-100 text-blue-800" : undefined}
            >
              {t(locale, `userDashboard.status.${req.status}`, req.status)}
            </Badge>
            <UrgencyBadge urgency={req.urgency} />
            <span className="flex items-center gap-1 text-sm text-[#64748B]">
              <MapPin className="h-4 w-4" />
              {req.city}
            </span>
            <span className="flex items-center gap-1 text-sm text-[#64748B]">
              <Calendar className="h-4 w-4" />
              {new Date(req.createdAt).toLocaleDateString("sr")}
            </span>
            <span className="flex items-center gap-1 text-sm text-[#64748B]">
              <User className="h-4 w-4" />
              {requesterName}
            </span>
            {isRequesterVerified && (
              <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-800">
                {t(locale, "requestDetail.verifiedUser", "Verifikovan korisnik")}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isOwner && req.status === "OPEN" && req.adminStatus === "PENDING_REVIEW" && (
            <p className="rounded-lg border border-amber-200 bg-amber-50/90 px-3 py-2 text-sm text-amber-950">
              {t(locale, "requestDetail.pendingReview", "Zahtjev trenutno čeka pregled administratora.")}
            </p>
          )}
          {isOwner && req.status === "OPEN" && req.adminStatus === "DISTRIBUTED" && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              {t(locale, "requestDetail.distributed", "Zahtjev je odobren i prosleđen majstorima.")}
            </p>
          )}
          {isOwner && req.status === "OPEN" && req.adminStatus === "HAS_OFFERS" && (
            <p className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-950">
              {t(locale, "requestDetail.hasOffers", "Imate nove ponude — pogledajte ih ispod.")}
            </p>
          )}
          <div>
            <h3 className="text-sm font-medium text-[#475569]">{t(locale, "requestDetail.description", "Opis")}</h3>
            <p className="mt-1 text-[#64748B]">{req.description}</p>
          </div>
          {req.photos && req.photos.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-[#475569]">{t(locale, "requestDetail.photos", "Slike")}</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {req.photos.map((url) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer" className="relative block h-24 w-24">
                    <Image
                      src={url}
                      alt=""
                      width={96}
                      height={96}
                      className="rounded-lg object-cover"
                      unoptimized={isRemoteImage(url)}
                    />
                  </a>
                ))}
              </div>
            </div>
          )}
          {(isOwner || handymanUnlocked) && req.address && (
            <div>
              <h3 className="text-sm font-medium text-[#475569]">{t(locale, "requestDetail.address", "Adresa")}</h3>
              <p className="mt-1 text-[#64748B]">{req.address}</p>
            </div>
          )}
          {(isOwner || handymanUnlocked) && (req.requesterPhone || req.requesterViberPhone || req.requesterWhatsappPhone || req.requesterEmail) && (
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
              <h3 className="text-sm font-medium text-[#475569]">{t(locale, "requestDetail.contact", "Kontakt")}</h3>
              <div className="mt-2 space-y-1.5 text-sm text-[#64748B]">
                {req.requesterPhone && (
                  <p>
                    {t(locale, "requestDetail.phone", "Telefon")}:{" "}
                    <a className="font-medium text-blue-700 hover:underline" href={`tel:${req.requesterPhone.replace(/\s/g, "")}`}>
                      {req.requesterPhone}
                    </a>
                  </p>
                )}
                {req.requesterEmail && <p>Email: <span className="font-medium text-slate-700">{req.requesterEmail}</span></p>}
                {req.requesterViberPhone && (
                  <p>
                    Viber:{" "}
                    <a className="font-medium text-blue-700 hover:underline" href={viberHref(req.requesterViberPhone)}>
                      {req.requesterViberPhone}
                    </a>
                  </p>
                )}
                {req.requesterWhatsappPhone && (
                  <p>
                    WhatsApp:{" "}
                    <a
                      className="font-medium text-blue-700 hover:underline"
                      href={whatsappHref(req.requesterWhatsappPhone)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {req.requesterWhatsappPhone}
                    </a>
                  </p>
                )}
                {session?.user?.role === "HANDYMAN" && !isOwner && handymanUnlocked ? (
                  <HandymanQuickMessage
                    customerName={req.requesterName ?? null}
                    handymanName={session.user.name ?? null}
                    category={req.category}
                    title={req.title ?? req.category}
                    city={req.city}
                    link={`${getSiteUrl()}/request/${req.id}`}
                    phone={req.requesterPhone ?? null}
                    viberPhone={req.requesterViberPhone ?? null}
                    whatsappPhone={req.requesterWhatsappPhone ?? null}
                  />
                ) : null}
              </div>
            </div>
          )}
          {session?.user?.role === "HANDYMAN" && !isOwner && (
            <div className="rounded-3xl border border-amber-200/60 bg-gradient-to-br from-amber-50/90 via-white to-slate-50 p-6 shadow-inner md:p-7">
              <h3 className="font-display text-lg font-bold text-brand-navy">{creditsOn
                  ? t(locale, "requestDetail.unlockTitle", "Otključaj kontakt za ovaj posao")
                  : "Javite se kupcu za ovaj posao"}</h3>
              {creditsOn ? (
                <>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {t(locale, "requestDetail.unlockIntro", "Pregled opisa, grada i slika je besplatan. Plaćate samo kada želite kontakt — bez pretplate.")}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {t(locale, "requestDetail.unlockSteps", "Prvo otključavate kontakt kreditima. Zatim odmah vidite telefon / Viber / WhatsApp.")}
                  </p>
                  <LeadPriceBreakdown breakdown={creditsBreakdown} />
                </>
              ) : (
                <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                  <p className="text-sm font-bold text-emerald-900">
                    {t(locale, "requestDetail.freeNow", "Kontakt je besplatan — bez kredita.")}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-emerald-800">
                    {t(locale, "requestDetail.freeCap", "Kontakt dobija najviše {max} majstora — oni koji se prvi jave. Javite se brzo.").replace("{max}", String(maxUnlocks))}
                  </p>
                </div>
              )}
              {!handymanUnlocked && (
                <p className="mt-3 text-sm font-semibold text-slate-700">
                  {leadFull
                    ? t(locale, "requestDetail.leadFull", "Popunjeno — već su se javili majstori.")
                    : t(locale, "requestDetail.slotsLeft", "Slobodna mjesta: {left} od {max}")
                        .replace("{left}", String(maxUnlocks - unlockCount))
                        .replace("{max}", String(maxUnlocks))}
                </p>
              )}
              {!leadFull && (
                <div className="mt-5">
                  <UnlockContactButton
                    requestId={req.id}
                    alreadyUnlocked={handymanUnlocked}
                    creditsRequired={creditsOn ? creditsRequired : 0}
                    insufficientCredits={insufficientCredits}
                    free={!creditsOn}
                  />
                </div>
              )}
            </div>
          )}
          {session?.user?.role === "HANDYMAN" && !isOwner && (
            <HandymanPushNotificationsCard hideWhenEnabled />
          )}
          {isOwner &&
            (session || guestAccessTokenPlain) &&
            (req.status === "OPEN" || req.status === "IN_PROGRESS") && (
            <div className="border-t border-[#E2E8F0] pt-2">
              <CancelRequestButton
                requestId={req.id}
                guestAccessToken={!req.userId ? guestAccessTokenPlain ?? undefined : undefined}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {isOwner && req.status === "IN_PROGRESS" && acceptedOffer && (
        <Card className="mt-6 rounded-xl bg-white shadow-sm transition hover:shadow-md">
          <CardHeader>
            <CardTitle>{t(locale, "requestDetail.acceptedOffer", "Prihvaćena ponuda")}</CardTitle>
            <CardDescription>
              {session
                ? t(locale, "requestDetail.jobInProgress", "Posao je u toku. Kada majstor završi, označite ga kao završen.")
                : t(locale, "requestDetail.choiceReceived", "Vaš izbor je primljen. Majstor će vas kontaktirati.")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {session?.user?.id ? (
              <>
                <RequestDetailClient
                  requestId={req.id}
                  acceptedOffer={acceptedOffer}
                  sessionUserId={session.user.id}
                />
                <RequestChatPanel requestId={req.id} />
              </>
            ) : guestAccessTokenPlain ? (
              <RequestDetailClient
                requestId={req.id}
                acceptedOffer={acceptedOffer}
                guestAccessToken={guestAccessTokenPlain}
              />
            ) : null}
          </CardContent>
        </Card>
      )}

      {session?.user?.role === "HANDYMAN" &&
        req.status === "IN_PROGRESS" &&
        acceptedOffer?.handymanId === session.user.id && (
          <Card className="mt-6 rounded-xl bg-white shadow-sm transition hover:shadow-md">
            <CardHeader>
              <CardTitle>{t(locale, "requestDetail.chatWithUser", "Razgovor sa korisnikom")}</CardTitle>
            </CardHeader>
            <CardContent>
              <RequestChatPanel requestId={req.id} />
            </CardContent>
          </Card>
        )}

      {isOwner && session?.user?.id && req.status === "COMPLETED" && req.reviews.length === 0 && acceptedOffer && (
        <Card className="mt-6 rounded-xl bg-white shadow-sm transition hover:shadow-md">
          <CardHeader>
            <CardTitle>{t(locale, "requestDetail.leaveReview", "Ostavite recenziju")}</CardTitle>
            <CardDescription>{t(locale, "requestDetail.reviewHandyman", "Ocijenite majstora {name}").replace("{name}", acceptedOffer.handyman.name ?? "")}</CardDescription>
          </CardHeader>
          <CardContent>
            <RequestDetailClient
              requestId={req.id}
              acceptedOffer={acceptedOffer}
              sessionUserId={session!.user!.id}
              showReviewForm
            />
          </CardContent>
        </Card>
      )}

      {req.reviews[0] && (
        <Card className="mt-6 rounded-xl bg-white shadow-sm transition hover:shadow-md">
          <CardHeader>
            <CardTitle>{t(locale, "requestDetail.yourReview", "Vaša recenzija")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-lg font-medium">{req.reviews[0].rating}/5</span>
              {req.reviews[0].comment && <p>{req.reviews[0].comment}</p>}
            </div>
          </CardContent>
        </Card>
      )}

      {isOwner && session?.user?.role === "USER" && req.status === "OPEN" && (
        <Card className="mt-6 rounded-xl bg-white shadow-sm transition hover:shadow-md">
          <CardContent className="pt-6">
            <InviteHandymanForm requestId={req.id} />
          </CardContent>
        </Card>
      )}

      {session?.user?.role === "HANDYMAN" && req.status === "OPEN" && handymanUnlocked && (() => {
        const alreadySent = req.offers.some((o) => o.handyman.id === session.user.id);
        return alreadySent ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-800">
            {t(locale, "requestDetail.alreadySentOffer", "Već ste poslali ponudu na ovaj zahtjev. Čekate odgovor od klijenta.")}
          </div>
        ) : (
          <div className="mt-6">
            <SendOfferForm requestId={req.id} />
          </div>
        );
      })()}

      {isOwner && req.offers.length === 0 && (
        <Card className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/80">
          <CardHeader>
            <CardTitle className="text-base">{t(locale, "requestDetail.noOffersTitle", "Ponude")}</CardTitle>
            <CardDescription>{t(locale, "requestDetail.noOffersDescription", "Još nema ponuda. Biće prikazane ovdje čim stignu.")}</CardDescription>
          </CardHeader>
        </Card>
      )}

      {(isOwner || session?.user?.role === "HANDYMAN") && req.offers.length > 0 && (
        <Card className="mt-6 rounded-xl bg-white shadow-sm transition hover:shadow-md">
          <CardHeader>
            <CardTitle className="text-xl">{t(locale, "requestDetail.offers", "Ponude ({count})").replace("{count}", String(req.offers.length))}</CardTitle>
            <CardDescription>{t(locale, "requestDetail.offersDescription", "Uporedite ponude i izaberite najboljeg majstora")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {req.offers.map((offer) => (
                <OfferCard
                  key={offer.id}
                  offer={offer}
                  isOwner={isOwner}
                  requestStatus={req.status}
                  guestAccessToken={isOwner && !req.userId ? guestAccessTokenPlain ?? undefined : undefined}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {!session && !isOwner && (
        <div className="mt-6 overflow-hidden rounded-3xl border border-amber-300 bg-brand-navy shadow-lg">
          <div className="h-2 bg-[repeating-linear-gradient(135deg,#f5b800_0_14px,#0b1a33_14px_28px)]" aria-hidden />
          <div className="p-5 sm:p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-400">Vi ste majstor?</p>
            <h3 className="mt-1 text-xl font-extrabold leading-snug text-white">Prijavite se i uzmite broj kupca — besplatno</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Kontakt dobijaju majstori koji se prvi jave. Poslije prijave vraćate se baš na ovaj posao.
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Link
                href={`/login?callbackUrl=${encodeURIComponent(`/request/${id}`)}`}
                className="inline-flex h-12 items-center justify-center rounded-xl bg-amber-400 px-5 text-base font-extrabold text-brand-navy hover:bg-amber-300"
              >
                Prijavi se
              </Link>
              <Link
                href="/register?type=majstor"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-white/25 px-5 text-base font-bold text-white hover:bg-white/10"
              >
                Nemam nalog — registracija
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
