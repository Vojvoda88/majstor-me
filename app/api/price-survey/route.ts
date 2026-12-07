import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getPriceGuide } from "@/lib/price-guide";
import { getRequestClientIp } from "@/lib/request-ip";
import { logError } from "@/lib/logger";

export const dynamic = "force-dynamic";

const price = z.number().finite().min(0).max(100000);

const schema = z.object({
  guideSlug: z.string().min(1).max(80),
  answers: z.record(z.string().max(60), z.object({ min: price.optional(), max: price.optional() })),
  minCallout: price.optional(),
  city: z.string().trim().max(60).optional(),
  comment: z.string().trim().max(1000).optional(),
  /** Honeypot — pravi korisnici ga ne vide i ostavljaju prazno. */
  website: z.string().max(0).optional(),
});

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Neispravni podaci" }, { status: 400 });
    }
    const data = parsed.data;
    const guide = getPriceGuide(data.guideSlug);
    if (!guide) {
      return NextResponse.json({ success: false, error: "Nepoznat zanat" }, { status: 400 });
    }

    // Zadrži samo poznate stavke sa barem jednom vrijednošću; zamijeni min/max ako su obrnuti.
    const known = new Set(guide.items.map((i) => i.id));
    const answers: Record<string, { min?: number; max?: number }> = {};
    for (const [id, v] of Object.entries(data.answers)) {
      if (!known.has(id) || (v.min == null && v.max == null)) continue;
      const lo = v.min != null && v.max != null ? Math.min(v.min, v.max) : v.min;
      const hi = v.min != null && v.max != null ? Math.max(v.min, v.max) : v.max;
      answers[id] = { ...(lo != null ? { min: lo } : {}), ...(hi != null ? { max: hi } : {}) };
    }
    if (Object.keys(answers).length === 0 && data.minCallout == null) {
      return NextResponse.json({ success: false, error: "Upišite barem jednu cijenu" }, { status: 400 });
    }

    const session = await auth();
    const ipHash = createHash("sha256")
      .update(`${getRequestClientIp(request)}|${process.env.NEXTAUTH_SECRET ?? ""}`)
      .digest("hex")
      .slice(0, 32);

    const { prisma } = await import("@/lib/db");
    // Ista osoba (prijavljena ili ista IP) za isti zanat u zadnja 24h → ažuriraj umjesto duplog unosa.
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const existing = await prisma.priceSurveyResponse.findFirst({
      where: {
        guideSlug: guide.slug,
        createdAt: { gte: since },
        ...(session?.user?.id ? { userId: session.user.id } : { ipHash }),
      },
      select: { id: true },
    });
    const record = {
      guideSlug: guide.slug,
      answers,
      minCallout: data.minCallout ?? null,
      city: data.city || null,
      comment: data.comment || null,
      userId: session?.user?.id ?? null,
      ipHash,
    };
    if (existing) {
      await prisma.priceSurveyResponse.update({ where: { id: existing.id }, data: record });
    } else {
      await prisma.priceSurveyResponse.create({ data: record });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    logError("Price survey error", error);
    return NextResponse.json({ success: false, error: "Greška pri slanju" }, { status: 500 });
  }
}
