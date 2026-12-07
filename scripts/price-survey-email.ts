/**
 * Email majstorima: poziv na anketu o cijenama rada (/anketa-cijene).
 * Svaki majstor dobija link sa unaprijed izabranim zanatom (prema njegovim kategorijama).
 *
 * Podrazumijevano DRY RUN (ništa se ne šalje, samo ispis).
 * Test na jednu adresu: npx tsx --env-file=.env scripts/price-survey-email.ts --send --only=adresa@primjer.com
 * Slanje svima:         npx tsx --env-file=.env scripts/price-survey-email.ts --send
 */
import { PrismaClient } from "@prisma/client";
import { Resend } from "resend";
import { PUBLIC_CATEGORY_LISTING } from "../lib/categories";
import { PRICE_GUIDES } from "../lib/price-guide";

const SEND = process.argv.includes("--send");
const ONLY = process.argv.find((a) => a.startsWith("--only="))?.slice("--only=".length).trim().toLowerCase();
const SITE = (process.env.NEXT_PUBLIC_APP_URL || "https://www.brzimajstor.me").replace(/\/$/, "");
const SUBJECT = "Koliko naplaćujete? Kratka anketa (2 minuta)";

function guideSlugForCategories(categoryNames: string[]): string | undefined {
  for (const name of categoryNames) {
    const cat = PUBLIC_CATEGORY_LISTING.find((c) => c.internalCategory === name || c.displayName === name);
    const guide = cat && PRICE_GUIDES.find((g) => g.categorySlug === cat.slug);
    if (guide) return guide.slug;
  }
  return undefined;
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function textBody(name: string, link: string) {
  return `Zdravo${name ? ` ${name}` : ""},

Pravimo javni cjenovnik majstorskih radova u Crnoj Gori — "prema podacima majstora sa BrziMajstor.ME".
U Crnoj Gori skoro da nema objavljenih cijena rada, pa klijenti ne znaju šta je fer cijena i često se cjenkaju bez razloga.

Upišite koliko vi obično naplaćujete (od – do). Traje 2 minuta, sve je opciono i anonimno — objavljujemo samo zbirne raspone, nikad vaše ime.

${link}

Hvala!
— BrziMajstor.ME`;
}

function htmlBody(name: string, link: string) {
  const greeting = name ? `Zdravo ${escapeHtml(name)},` : "Zdravo,";
  return `
    <p>${greeting}</p>
    <p>Pravimo javni cjenovnik majstorskih radova u Crnoj Gori — <strong>„prema podacima majstora sa BrziMajstor.ME”</strong>.
    U Crnoj Gori skoro da nema objavljenih cijena rada, pa klijenti ne znaju šta je fer cijena i često se cjenkaju bez razloga.</p>
    <p>Upišite koliko vi obično naplaćujete (od – do). <strong>Traje 2 minuta</strong>, sve je opciono i <strong>anonimno</strong> — objavljujemo samo zbirne raspone, nikad vaše ime.</p>
    <p><a href="${link}" style="display:inline-block;padding:12px 24px;background:#2563EB;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">Popuni anketu →</a></p>
    <p>Hvala!<br/>— BrziMajstor.ME</p>
  `;
}

async function main() {
  const prisma = new PrismaClient();
  try {
    const handymen = await prisma.user.findMany({
      where: {
        role: "HANDYMAN",
        email: { not: { endsWith: "@test.me" } },
        handymanProfile: { workerStatus: "ACTIVE" },
      },
      select: {
        email: true,
        name: true,
        handymanProfile: { select: { workerCategories: { select: { category: { select: { name: true } } } } } },
      },
    });
    const recipients = handymen
      .filter((h) => h.email && !/demo/i.test(h.email))
      .filter((h) => !ONLY || h.email!.toLowerCase() === ONLY)
      .map((h) => {
        const cats = h.handymanProfile?.workerCategories.map((w) => w.category.name) ?? [];
        const slug = guideSlugForCategories(cats);
        return {
          email: h.email!,
          name: (h.name ?? "").trim(),
          link: `${SITE}/anketa-cijene${slug ? `?zanat=${slug}` : ""}`,
          slug,
        };
      });

    const withGuide = recipients.filter((r) => r.slug).length;
    console.log(`Primalaca: ${recipients.length} (sa unaprijed izabranim zanatom: ${withGuide})`);
    if (!SEND) {
      console.log("Dry run — ništa nije poslato. Dodajte --send za slanje.");
      return;
    }

    const key = process.env.RESEND_API_KEY?.trim();
    if (!key) throw new Error("RESEND_API_KEY nije u .env");
    const resend = new Resend(key);
    const from = process.env.EMAIL_FROM?.trim() ?? "BrziMajstor.ME <noreply@brzimajstor.me>";

    let ok = 0;
    for (const r of recipients) {
      const res = await resend.emails.send({
        from,
        to: r.email,
        subject: SUBJECT,
        text: textBody(r.name, r.link),
        html: htmlBody(r.name, r.link),
      });
      if (res.error) console.error("Greška:", r.email, res.error.message);
      else ok++;
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
    console.log(`Poslato: ${ok}/${recipients.length}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
