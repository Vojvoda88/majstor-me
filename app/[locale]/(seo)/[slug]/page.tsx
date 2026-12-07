import { notFound, permanentRedirect } from "next/navigation";
import { parseCategoryCitySlug } from "@/lib/slugs";

/**
 * Namjerno dinamički: ovdje se samo preusmjerava ili vraća 404. Kao ISR stranica Next 14
 * vraća status 200 umjesto 308/404 (loše za SEO), a posao je ionako jeftin.
 */
export const dynamic = "force-dynamic";

/**
 * Stari format jednog segmenta ({slug}-{grad}) — trajni preusmjeravanje na /{usluga}/{grad}.
 */
export default async function LegacySeoLandingRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const parsed = parseCategoryCitySlug(slug);
  if (!parsed) notFound();
  permanentRedirect(`/${parsed.categorySlug}/${parsed.citySlug}`);
}
