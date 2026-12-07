import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { sendOfferAcceptedEmail } from "@/lib/email";
import { createNotification } from "@/lib/notifications";
import { logError } from "@/lib/logger";
import { guestPlainTokenMatchesHash } from "@/lib/guest-request-token";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { prisma } = await import("@/lib/db");
    const session = await auth();
    const { id: offerId } = await params;

    const offer = await prisma.offer.findUnique({
      where: { id: offerId },
      include: { request: true },
    });

    if (!offer) {
      return NextResponse.json(
        { success: false, error: "Ponuda nije pronađena" },
        { status: 404 }
      );
    }

    const req = offer.request;
    let isOwner = false;
    if (req.userId && session?.user?.id === req.userId) {
      isOwner = true;
    } else if (!req.userId && req.guestAccessTokenHash) {
      const body = await request.json().catch(() => ({}));
      const token = (body as { token?: string }).token;
      isOwner = guestPlainTokenMatchesHash(token, req.guestAccessTokenHash);
    }

    if (!isOwner) {
      return NextResponse.json(
        { success: false, error: "Samo vlasnik zahtjeva može prihvatiti ponudu" },
        { status: 403 }
      );
    }

    if (offer.status !== "PENDING") {
      return NextResponse.json(
        { success: false, error: "Ponuda nije dostupna za prihvatanje" },
        { status: 400 }
      );
    }

    if (offer.request.status !== "OPEN") {
      return NextResponse.json(
        { success: false, error: "Zahtjev više ne prihvata ponude" },
        { status: 400 }
      );
    }

    // Uslovni upisi: ako je u međuvremenu prihvaćena druga ponuda (dupli klik / dva taba),
    // zahtjev više nije OPEN i transakcija se poništava — nikad dvije prihvaćene ponude.
    const accepted = await prisma.$transaction(async (tx) => {
      const reqClaim = await tx.request.updateMany({
        where: { id: offer.requestId, status: "OPEN" },
        data: { status: "IN_PROGRESS" },
      });
      if (reqClaim.count !== 1) return false;
      const offerClaim = await tx.offer.updateMany({
        where: { id: offerId, status: "PENDING" },
        data: { status: "ACCEPTED" },
      });
      if (offerClaim.count !== 1) throw new Error("OFFER_NOT_PENDING");
      await tx.offer.updateMany({
        where: { requestId: offer.requestId, id: { not: offerId } },
        data: { status: "REJECTED" },
      });
      return true;
    }).catch((e: unknown) => {
      if (e instanceof Error && e.message === "OFFER_NOT_PENDING") return false;
      throw e;
    });
    if (!accepted) {
      return NextResponse.json(
        { success: false, error: "Ponuda nije dostupna za prihvatanje" },
        { status: 409 }
      );
    }

    const requesterName = req.userId
      ? (await prisma.user.findUnique({
          where: { id: req.userId },
          select: { name: true },
        }))?.name
      : req.requesterName;
    await sendOfferAcceptedEmail(
      offer.handymanId,
      offer.request.category,
      requesterName ?? "Korisnik"
    );
    await createNotification(offer.handymanId, "OFFER_ACCEPTED", "Ponuda prihvaćena", {
      body: `${requesterName ?? "Korisnik"} je prihvatio vašu ponudu za ${offer.request.category}`,
      link: `/request/${offer.requestId}`,
    });

    const updated = await prisma.offer.findUnique({
      where: { id: offerId },
      include: { request: true },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    logError("Accept offer error", error);
    return NextResponse.json(
      { success: false, error: "Greška pri prihvatanju ponude" },
      { status: 500 }
    );
  }
}
