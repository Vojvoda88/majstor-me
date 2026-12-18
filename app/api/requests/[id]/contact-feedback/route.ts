import { NextResponse } from "next/server";
import { recordContactFeedback, verifyContactFeedback } from "@/lib/customer-contact-feedback";

export const dynamic = "force-dynamic";

/**
 * Klik iz emaila / stranice zahtjeva / poruke: „Javio mi se“ / „Nije se javio“.
 * Potpisan link (HMAC) — bez prijave.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(req.url);
  const answer = url.searchParams.get("a");
  const sig = url.searchParams.get("s");
  const thanks = new URL("/hvala-na-odgovoru", url.origin);

  if ((answer !== "da" && answer !== "ne") || !verifyContactFeedback(id, sig)) {
    thanks.searchParams.set("a", "greska");
    return NextResponse.redirect(thanks, 303);
  }

  const { prisma } = await import("@/lib/db");
  const exists = await prisma.request.findUnique({ where: { id }, select: { id: true } });
  if (exists) await recordContactFeedback(prisma, id, answer);

  thanks.searchParams.set("a", answer);
  if (answer === "da" && sig) {
    thanks.searchParams.set("r", id);
    thanks.searchParams.set("s", sig);
  }
  return NextResponse.redirect(thanks, 303);
}
