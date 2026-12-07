/**
 * Email podsjetnik majstorima koji NEMAJU uključena push obavještenja.
 *
 * Podrazumijevano samo ISPISUJE koliko bi emailova otišlo (dry run).
 * Slanje:   npx tsx --env-file=.env scripts/push-reminder-email.ts --send
 * Test na jednu adresu: npx tsx --env-file=.env scripts/push-reminder-email.ts --send --only=adresa@primjer.com
 */
import { PrismaClient } from "@prisma/client";
import { Resend } from "resend";

const SEND = process.argv.includes("--send");
const ONLY = process.argv.find((a) => a.startsWith("--only="))?.slice("--only=".length).trim().toLowerCase();
const SITE = (process.env.NEXT_PUBLIC_APP_URL || "https://www.brzimajstor.me").replace(/\/$/, "");
const LINK = `${SITE}/dashboard/handyman`;
const SUBJECT = "Uključite obavještenja — ne propustite nove poslove";

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function textBody(name: string) {
  return `Zdravo${name ? ` ${name}` : ""},

Na BrziMajstor.ME stižu novi zahtjevi iz vaše kategorije, ali na vašem telefonu obavještenja nijesu uključena — zato ih možete propustiti. Majstori koji se jave prvi najčešće dobiju posao.

Kako uključiti (traje 10 sekundi):
1. Otvorite ${LINK} na telefonu i prijavite se.
2. Kliknite „Uključi obavještenja" i dozvolite.
(iPhone: prvo „Dodaj na početni ekran", pa otvorite aplikaciju sa početnog ekrana.)

Hvala!
— BrziMajstor.ME`;
}

function htmlBody(name: string) {
  const greeting = name ? `Zdravo ${escapeHtml(name)},` : "Zdravo,";
  return `
    <p>${greeting}</p>
    <p>Na <strong>BrziMajstor.ME</strong> stižu novi zahtjevi iz vaše kategorije, ali na vašem telefonu <strong>obavještenja nijesu uključena</strong> — zato ih možete propustiti. Majstori koji se jave prvi najčešće dobiju posao.</p>
    <p><strong>Kako uključiti (10 sekundi):</strong></p>
    <ol>
      <li>Otvorite panel na telefonu i prijavite se.</li>
      <li>Kliknite <strong>„Uključi obavještenja"</strong> i dozvolite.</li>
    </ol>
    <p><a href="${LINK}" style="display:inline-block;padding:12px 24px;background:#2563EB;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">Uključi obavještenja →</a></p>
    <p><small>iPhone: prvo „Dodaj na početni ekran", pa otvorite aplikaciju sa početnog ekrana.</small></p>
    <p>— BrziMajstor.ME</p>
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
        pushSubscriptions: { none: {} },
      },
      select: { email: true, name: true },
    });
    const recipients = handymen
      .filter((h) => h.email && !/demo/i.test(h.email))
      .filter((h) => !ONLY || h.email!.toLowerCase() === ONLY);

    console.log(`Majstora bez push obavještenja: ${recipients.length}`);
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
      const name = (r.name ?? "").trim();
      const res = await resend.emails.send({
        from,
        to: r.email!,
        subject: SUBJECT,
        text: textBody(name),
        html: htmlBody(name),
      });
      if (res.error) console.error("Greška:", r.email, res.error.message);
      else ok++;
      await new Promise((resolve) => setTimeout(resolve, 600)); // Resend limit ~2/s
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
