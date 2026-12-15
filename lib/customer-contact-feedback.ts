/**
 * Povratna informacija kupca: „Da li vam se javio majstor?“
 * - potpisani linkovi (bez prijave) za email, stranicu zahtjeva i admin poruke
 * - odgovori se čuvaju kao funnel_events (event = customer_contact_feedback) — bez izmjene šeme
 */
import { createHmac, timingSafeEqual } from "crypto";
import type { PrismaClient } from "@prisma/client";
import { getSiteUrl } from "@/lib/site-url";
import { trackFunnelEvent } from "@/lib/funnel-events";

export type ContactFeedbackAnswer = "da" | "ne";

function secret(): string {
  return process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || "bm-dev-feedback-secret";
}

export function signContactFeedback(requestId: string): string {
  return createHmac("sha256", secret()).update(`contact-feedback:${requestId}`).digest("hex").slice(0, 32);
}

export function verifyContactFeedback(requestId: string, sig: string | null | undefined): boolean {
  if (!sig || !/^[a-f0-9]{32}$/.test(sig)) return false;
  const expected = signContactFeedback(requestId);
  return timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}

/** Apsolutni link (za email / Viber); relativan ako `absolute` = false. */
export function contactFeedbackUrl(requestId: string, answer: ContactFeedbackAnswer, absolute = true): string {
  const path = `/api/requests/${encodeURIComponent(requestId)}/contact-feedback?a=${answer}&s=${signContactFeedback(requestId)}`;
  return absolute ? `${getSiteUrl().replace(/\/$/, "")}${path}` : path;
}

export async function recordContactFeedback(
  prisma: Pick<PrismaClient, "funnelEvent">,
  requestId: string,
  answer: ContactFeedbackAnswer
): Promise<void> {
  await trackFunnelEvent(prisma, "customer_contact_feedback", { requestId, answer });
}

export type ContactFeedbackInfo = { answer: ContactFeedbackAnswer; at: Date };

/** Posljednji odgovor kupca po zahtjevu (zadnjih `days` dana). */
export async function getLatestContactFeedback(
  prisma: Pick<PrismaClient, "funnelEvent">,
  opts: { requestIds?: string[]; days?: number } = {}
): Promise<Map<string, ContactFeedbackInfo>> {
  const since = new Date(Date.now() - (opts.days ?? 120) * 24 * 60 * 60 * 1000);
  const rows = await prisma.funnelEvent.findMany({
    where: { event: "customer_contact_feedback", createdAt: { gte: since } },
    select: { metadata: true, createdAt: true },
    orderBy: { createdAt: "asc" },
    take: 2000,
  });
  const want = opts.requestIds ? new Set(opts.requestIds) : null;
  const out = new Map<string, ContactFeedbackInfo>();
  for (const r of rows) {
    const m = (r.metadata ?? {}) as { requestId?: unknown; answer?: unknown };
    const id = typeof m.requestId === "string" ? m.requestId : null;
    const a = m.answer === "da" || m.answer === "ne" ? m.answer : null;
    if (!id || !a) continue;
    if (want && !want.has(id)) continue;
    out.set(id, { answer: a, at: r.createdAt });
  }
  return out;
}
