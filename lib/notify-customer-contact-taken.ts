/**
 * Kad majstor uzme kontakt: obavijesti kupca (nalog: in-app + push; email ako postoji).
 * Ne baca grešku — otključavanje ne smije pasti zbog obavještenja.
 */
import type { PrismaClient } from "@prisma/client";
import { getSiteUrl } from "@/lib/site-url";
import { createNotification } from "@/lib/notifications";
import { sendPushToUser } from "@/lib/push";
import { sendContactTakenEmail } from "@/lib/email";
import { contactFeedbackUrl } from "@/lib/customer-contact-feedback";
import { trackFunnelEvent } from "@/lib/funnel-events";

export async function notifyCustomerContactTaken(
  prisma: PrismaClient,
  opts: { requestId: string; handymanId: string; handymanName?: string | null }
): Promise<void> {
  try {
    const req = await prisma.request.findUnique({
      where: { id: opts.requestId },
      select: {
        id: true,
        userId: true,
        title: true,
        category: true,
        city: true,
        requesterName: true,
        requesterEmail: true,
        user: { select: { name: true, email: true } },
      },
    });
    if (!req) return;

    const site = getSiteUrl().replace(/\/$/, "");
    const handymanName = opts.handymanName?.trim() || "Majstor";
    const profilePath = `/handyman/${opts.handymanId}`;
    const title = req.title?.trim() || req.category;
    const body = `${handymanName} (${req.category}, ${req.city}) je preuzeo vaš kontakt i javiće vam se. Poziv može stići sa nepoznatog broja.`;

    let inApp = false;
    let push = 0;
    if (req.userId) {
      await createNotification(req.userId, "CONTACT_TAKEN", "Majstor će vam se javiti", {
        body,
        link: `/request/${req.id}`,
        idempotencyKey: `contact-taken:${req.id}:${opts.handymanId}`,
      });
      inApp = true;
      push = await sendPushToUser(
        prisma,
        req.userId,
        { title: "Majstor će vam se javiti", body, link: `/request/${req.id}`, tag: `contact-taken-${req.id}` },
        { requestId: req.id }
      ).catch(() => 0);
    }

    const emailed = await sendContactTakenEmail({
      to: req.requesterEmail ?? req.user?.email ?? null,
      customerName: req.requesterName ?? req.user?.name ?? null,
      handymanName,
      handymanProfileUrl: `${site}${profilePath}`,
      category: req.category,
      city: req.city,
      title,
      requestUrl: req.userId ? `${site}/request/${req.id}` : null,
      feedbackYesUrl: contactFeedbackUrl(req.id, "da"),
      feedbackNoUrl: contactFeedbackUrl(req.id, "ne"),
    });

    void trackFunnelEvent(prisma, "customer_notified_contact_taken", {
      requestId: req.id,
      handymanId: opts.handymanId,
      inApp,
      push,
      emailed,
    });
  } catch (err) {
    console.error("[notifyCustomerContactTaken]", err);
  }
}
