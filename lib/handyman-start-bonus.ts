import type { Prisma, PrismaClient } from "@prisma/client";

/**
 * Jednokratni start bonus za novog majstora (dodjeljuje se pri registraciji,
 * idempotentno preko `starterBonusGrantedAt`).
 * Da promijenite iznos — promijenite samo ovaj broj.
 */
export const HANDYMAN_START_BONUS_CREDITS = 400;

type PrismaLike = PrismaClient | Prisma.TransactionClient;

/**
 * Vraća iznos start bonusa. Namjerno bez upita u bazu (fiksan iznos), da javne
 * stranice ne bi pravile DB upit na svaki prikaz.
 * Argument ostaje radi kompatibilnosti sa postojećim pozivima.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function getHandymanStartBonusCredits(_prisma?: PrismaLike): Promise<number> {
  return HANDYMAN_START_BONUS_CREDITS;
}

export function formatHandymanStartBonusCredits(credits: number): string {
  return credits.toLocaleString("sr-Latn-ME");
}
