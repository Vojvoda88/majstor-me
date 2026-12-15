import { NextResponse, type NextRequest } from "next/server";
import { authFromNextRequest } from "@/lib/auth";
import { logError } from "@/lib/logger";
import {
  isCreditsRequired,
  getCreditsRequiredForLead,
  createUnlockAndSpendCreditsAtomic,
} from "@/lib/credits";
import { trackFunnelEvent } from "@/lib/funnel-events";
import { isApprovedForHandymen } from "@/lib/request-approval-gates";
import { notifyAdminsContactUnlocked } from "@/lib/admin-signals";
import { notifyCustomerContactTaken } from "@/lib/notify-customer-contact-taken";
import { getMaxUnlocksForCity } from "@/lib/lead-cap";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const log = (step: string, meta?: Record<string, unknown>) => {
    console.info("[UnlockContactAPI]", { step, ...(meta ?? {}) });
  };
  try {
    const { prisma } = await import("@/lib/db");
    const session = await authFromNextRequest(request);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Morate biti prijavljeni" },
        { status: 401 }
      );
    }

    if (session.user.role !== "HANDYMAN") {
      return NextResponse.json(
        { success: false, error: "Samo majstori mogu uzeti kontakt" },
        { status: 403 }
      );
    }
    log("auth_ok", { userId: session.user.id, role: session.user.role });

    const { id: requestId } = await params;

    const req = await prisma.request.findUnique({
      where: { id: requestId },
      include: {
        user: { select: { name: true, phone: true, email: true, emailVerified: true, phoneVerified: true } },
        contactUnlocks: { where: { handymanId: session.user.id } },
      },
    });

    if (!req) {
      return NextResponse.json(
        { success: false, error: "Zahtjev nije pronađen" },
        { status: 404 }
      );
    }
    log("request_found", {
      requestId,
      status: req.status,
      adminStatus: req.adminStatus,
      deletedAt: !!req.deletedAt,
    });

    if (!isApprovedForHandymen({
      status: req.status,
      adminStatus: req.adminStatus,
      deletedAt: req.deletedAt,
    })) {
      return NextResponse.json(
        { success: false, error: "Zahtjev još nije odobren za distribuciju majstorima." },
        { status: 400 }
      );
    }

    const profile = await prisma.handymanProfile.findUnique({
      where: { userId: session.user.id },
      select: { workerStatus: true },
    });
    if (!profile || (profile.workerStatus && profile.workerStatus !== "ACTIVE")) {
      return NextResponse.json(
        { success: false, error: "Vaš profil još nije odobren. Sačekajte odobrenje admina." },
        { status: 403 }
      );
    }
    log("handyman_ok", { userId: session.user.id, workerStatus: profile?.workerStatus ?? null });
    log("guard_ok", { requestId, userId: session.user.id });

    const alreadyUnlocked = req.contactUnlocks.length > 0;
    const requesterName = req.requesterName ?? req.user?.name ?? null;
    const phone = req.requesterPhone ?? req.user?.phone ?? null;
    const email = req.requesterEmail ?? req.user?.email ?? null;
    const isVerified = !!(req.user?.emailVerified != null || req.user?.phoneVerified != null);

    if (alreadyUnlocked) {
      const creditsRequired = getCreditsRequiredForLead({
        urgency: req.urgency,
        photos: req.photos,
        description: req.description,
        emailVerified: req.user?.emailVerified != null,
        phoneVerified: req.user?.phoneVerified != null,
      });
      return NextResponse.json({
        success: true,
        data: {
          phone,
          address: req.address,
          requesterName,
          email,
          isVerified,
          creditsSpent: isCreditsRequired() ? creditsRequired : 0,
          alreadyUnlocked: true,
        },
      });
    }

    const creditsRequired = getCreditsRequiredForLead({
      urgency: req.urgency,
      photos: req.photos,
      description: req.description,
      emailVerified: req.user?.emailVerified != null,
      phoneVerified: req.user?.phoneVerified != null,
    });

    if (!phone) {
      return NextResponse.json(
        { success: false, error: "Korisnik nije unio broj telefona" },
        { status: 400 }
      );
    }

    const unlockResult = await createUnlockAndSpendCreditsAtomic(prisma, {
      handymanId: session.user.id,
      requestId,
      creditsRequired,
      chargeCredits: isCreditsRequired(),
      maxUnlocks: getMaxUnlocksForCity(req.city),
    });
    if (!unlockResult.ok && unlockResult.leadFull) {
      return NextResponse.json(
        { success: false, error: unlockResult.error, leadFull: true },
        { status: 409 }
      );
    }
    if (!unlockResult.ok) {
      return NextResponse.json(
        {
          success: false,
          error: unlockResult.error,
          needsCredits: true,
          creditsRequired,
        },
        { status: 402 }
      );
    }
    log("tx_success", {
      requestId,
      userId: session.user.id,
      alreadyUnlocked: unlockResult.alreadyUnlocked,
      balanceAfter: unlockResult.balanceAfter,
    });

    void trackFunnelEvent(
      prisma,
      "unlock_success",
      { requestId, creditsSpent: creditsRequired },
      session.user.id
    );

    if (!unlockResult.alreadyUnlocked) {
      await notifyAdminsContactUnlocked({
        requestId,
        handymanUserId: session.user.id,
        handymanName: session.user.name,
        category: req.category,
        city: req.city,
        requestTitle: req.title,
      });
      await notifyCustomerContactTaken(prisma, {
        requestId,
        handymanId: session.user.id,
        handymanName: session.user.name,
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        phone,
        address: req.address,
        requesterName,
        email,
        isVerified,
        creditsSpent: isCreditsRequired() && !unlockResult.alreadyUnlocked ? creditsRequired : 0,
        alreadyUnlocked: unlockResult.alreadyUnlocked,
      },
    });
  } catch (error) {
    const e = error instanceof Error ? error : new Error(String(error));
    console.error("[UnlockContactAPI]", {
      step: "fatal",
      message: e.message,
      stack: process.env.NODE_ENV === "development" ? e.stack?.slice(0, 1200) : undefined,
    });
    logError("Unlock contact error", error);
    return NextResponse.json(
      { success: false, error: "Greška pri uzimanju kontakta" },
      { status: 500 }
    );
  }
}
