import type { PrismaClient } from "@prisma/client";
import { REQUEST_CATEGORY_FALLBACK } from "@/lib/constants";
import { dbCategoryNamesForDistributionFilter } from "@/lib/categories";
import { prismaWhereUserActiveHandymanWithProfileExtra } from "@/lib/handyman-truth";

export type OutreachHandyman = {
  userId: string;
  name: string;
  phone: string | null;
  viberPhone: string | null;
  whatsappPhone: string | null;
  cities: string[];
  categories: string[];
  /** Grad u kojem majstor živi (iz profila). */
  homeCity: string | null;
  livesInCity: boolean;
  /** Radi u gradu zahtjeva (po profilu). */
  cityMatch: boolean;
  hasPush: boolean;
  notified: boolean;
  unlocked: boolean;
};

/**
 * Majstori kojima admin može lično da pošalje zahtjev (Viber / WhatsApp sa svog broja).
 * Isti filter kategorija kao automatska distribucija; prvo oni iz grada zahtjeva.
 */
export async function getOutreachHandymen(
  prisma: PrismaClient,
  req: { id: string; category: string; city: string; extraDistributionCategories?: string[] | null }
): Promise<OutreachHandyman[]> {
  const isFallback = req.category === REQUEST_CATEGORY_FALLBACK;
  const names = new Set<string>();
  if (!isFallback) {
    for (const n of dbCategoryNamesForDistributionFilter(req.category)) names.add(n);
  }
  for (const extra of req.extraDistributionCategories ?? []) {
    for (const n of dbCategoryNamesForDistributionFilter(extra)) names.add(n);
  }

  const users = await prisma.user.findMany({
    where: prismaWhereUserActiveHandymanWithProfileExtra(
      names.size > 0
        ? { workerCategories: { some: { category: { name: { in: Array.from(names) } } } } }
        : {}
    ),
    select: {
      id: true,
      name: true,
      phone: true,
      city: true,
      handymanProfile: {
        select: {
          cities: true,
          viberPhone: true,
          whatsappPhone: true,
          workerCategories: { select: { category: { select: { name: true } } } },
        },
      },
    },
    take: 300,
  });

  const ids = users.map((u) => u.id);
  const [pushRows, notifRows, unlockRows] = await Promise.all([
    prisma.pushSubscription.findMany({ where: { userId: { in: ids } }, select: { userId: true }, distinct: ["userId"] }),
    prisma.notification.findMany({
      where: { userId: { in: ids }, link: { contains: req.id } },
      select: { userId: true },
      distinct: ["userId"],
    }),
    prisma.requestContactUnlock.findMany({ where: { requestId: req.id }, select: { handymanId: true } }),
  ]);
  const push = new Set(pushRows.map((r) => r.userId));
  const notified = new Set(notifRows.map((r) => r.userId));
  const unlocked = new Set(unlockRows.map((r) => r.handymanId));
  const city = req.city.trim().toLowerCase();

  const list: OutreachHandyman[] = users.map((u) => {
    const cities = u.handymanProfile?.cities ?? [];
    return {
      userId: u.id,
      name: u.name,
      phone: u.phone,
      viberPhone: u.handymanProfile?.viberPhone ?? null,
      whatsappPhone: u.handymanProfile?.whatsappPhone ?? null,
      cities,
      categories: (u.handymanProfile?.workerCategories ?? []).map((w) => w.category.name),
      homeCity: u.city ?? null,
      livesInCity: (u.city ?? "").trim().toLowerCase() === city,
      cityMatch: (u.city ?? "").trim().toLowerCase() === city || cities.some((c) => c.trim().toLowerCase() === city),
      hasPush: push.has(u.id),
      notified: notified.has(u.id),
      unlocked: unlocked.has(u.id),
    };
  });

  // Redoslijed za slanje sa telefona: grad zahtjeva → bez pusha (njih niko drugi ne obavijesti) → ime.
  // Oni koji su već uzeli kontakt idu na kraj grupe — njima ne treba poruka.
  return list.sort(
    (a, b) =>
      Number(b.livesInCity) - Number(a.livesInCity) ||
      Number(b.cityMatch) - Number(a.cityMatch) ||
      Number(a.unlocked) - Number(b.unlocked) ||
      Number(a.hasPush) - Number(b.hasPush) ||
      a.name.localeCompare(b.name, "sr")
  );
}
