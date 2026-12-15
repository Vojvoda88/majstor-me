/**
 * Koliko majstora može da otključa kontakt za jedan zahtjev.
 * Kupca ne smije zvati 15 ljudi: prvi koji se jave dobiju kontakt, ostali vide „popunjeno“.
 * Podgorica ima najviše majstora → manji limit; manji gradovi → veći, da se bar neko javi.
 */
const CITY_LIMITS: Record<string, number> = {
  podgorica: 3,
};
const DEFAULT_LIMIT = 5;

export function getMaxUnlocksForCity(city: string | null | undefined): number {
  const key = (city ?? "").trim().toLowerCase();
  return CITY_LIMITS[key] ?? DEFAULT_LIMIT;
}

export const LEAD_FULL_ERROR = "Ovaj zahtjev je popunjen — već su se javili majstori. Pratite nove zahtjeve.";
