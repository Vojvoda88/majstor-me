import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyContactFeedback } from "@/lib/customer-contact-feedback";
import { createNotification } from "@/lib/notifications";
import { logError } from "@/lib/logger";

export const dynamic = "force-dynamic";

/**
 * Ocjena majstora od strane kupca (i gosta) preko potpisanog linka iz „Javio mi se“.
 * Ocijeniti se može samo majstor koji je uzeo kontakt za taj zahtjev; jedna ocjena po majstoru (može se promijeniti).
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sig = new URL(req.url).searchParams.get("s");
  if (!verifyContactFeedback(id, sig)) {
    return NextResponse.json({ success: false, error: "Link nije ispravan." }, { status: 403 });
  }
  const { prisma } = await import("@/lib/db");
  const request = await prisma.request.findUnique({
    where: { id },
    select: {
      title: true,
      category: true,
      contactUnlocks: {
        orderBy: { createdAt: "asc" },
        select: { handyman: { select: { id: true, name: true, handymanProfile: { select: { avatarUrl: true } } } } },
      },
      reviews: { select: { revieweeId: true, rating: true } },
    },
  });
  if (!request) return NextResponse.json({ success: false, error: "Zahtjev nije pronađen." }, { status: 404 });

  const rated = new Map(request.reviews.map((r) => [r.revieweeId, r.rating]));
  return NextResponse.json({
    success: true,
    data: {
      title: request.title ?? request.category,
      handymen: request.contactUnlocks.map((u) => ({
        id: u.handyman.id,
        name: u.handyman.name,
        avatarUrl: u.handyman.handymanProfile?.avatarUrl ?? null,
        rating: rated.get(u.handyman.id) ?? null,
      })),
    },
  });
}

const bodySchema = z.object({
  s: z.string(),
  handymanId: z.string().min(1).max(64),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const parsed = bodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ success: false, error: "Neispravni podaci." }, { status: 400 });
    const { s, handymanId, rating } = parsed.data;
    const comment = parsed.data.comment?.trim() || null;
    if (!verifyContactFeedback(id, s)) {
      return NextResponse.json({ success: false, error: "Link nije ispravan." }, { status: 403 });
    }

    const { prisma } = await import("@/lib/db");
    const request = await prisma.request.findUnique({
      where: { id },
      select: { userId: true, category: true, contactUnlocks: { where: { handymanId }, select: { id: true } } },
    });
    if (!request) return NextResponse.json({ success: false, error: "Zahtjev nije pronađen." }, { status: 404 });
    if (request.contactUnlocks.length === 0) {
      return NextResponse.json({ success: false, error: "Ovaj majstor nije uzeo vaš kontakt." }, { status: 400 });
    }

    let isNew = false;
    await prisma.$transaction(async (tx) => {
      const existing = await tx.review.findUnique({
        where: { requestId_revieweeId: { requestId: id, revieweeId: handymanId } },
        select: { id: true },
      });
      isNew = !existing;
      await tx.review.upsert({
        where: { requestId_revieweeId: { requestId: id, revieweeId: handymanId } },
        create: { requestId: id, reviewerId: request.userId ?? null, revieweeId: handymanId, rating, comment },
        update: { rating, comment },
      });
      const agg = await tx.review.aggregate({ where: { revieweeId: handymanId }, _avg: { rating: true }, _count: true });
      await tx.handymanProfile.update({
        where: { userId: handymanId },
        data: { ratingAvg: Math.round((agg._avg.rating ?? 0) * 10) / 10, reviewCount: agg._count },
      });
    });

    if (isNew) {
      await createNotification(handymanId, "NEW_REVIEW", "Nova ocjena", {
        body: `Kupac vas je ocijenio ${rating}/5 (${request.category}).`,
        link: "/dashboard/handyman",
      }).catch(() => {});
    }
    return NextResponse.json({ success: true });
  } catch (e) {
    logError("rate handyman", e);
    return NextResponse.json({ success: false, error: "Greška. Pokušajte ponovo." }, { status: 500 });
  }
}
