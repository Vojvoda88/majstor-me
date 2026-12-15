import { Resend } from "resend";
import { getSiteUrl } from "@/lib/site-url";
import { phraseUGradu } from "@/lib/slugs";
import {
  buildHandymanNewRequestNotifyMessages,
  type HandymanNewRequestNotifyVariant,
} from "@/lib/handyman-request-notify-copy";

function escapeHtmlText(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

const from = process.env.EMAIL_FROM ?? "BrziMajstor.ME <onboarding@resend.dev>";
const appBaseUrl = getSiteUrl().replace(/\/$/, "");

export type EmailDeliveryResult =
  | { ok: true }
  | { ok: false; error: string; code: "EMAIL_NOT_CONFIGURED" | "EMAIL_FROM_INVALID" | "EMAIL_SEND_FAILED" };

function getEmailConfigError(): EmailDeliveryResult | null {
  if (!process.env.RESEND_API_KEY?.trim()) {
    console.warn("[email] RESEND_API_KEY nije postavljen.");
    return {
      ok: false,
      code: "EMAIL_NOT_CONFIGURED",
      error: "Email servis trenutno nije podešen. Kontaktirajte podršku.",
    };
  }

  const emailFrom = process.env.EMAIL_FROM?.trim();
  if (process.env.NODE_ENV === "production") {
    if (!emailFrom) {
      console.warn("[email] EMAIL_FROM nije postavljen u produkciji.");
      return {
        ok: false,
        code: "EMAIL_FROM_INVALID",
        error: "Email pošiljalac nije podešen. Kontaktirajte podršku.",
      };
    }
    if (emailFrom.toLowerCase().includes("@resend.dev")) {
      console.warn("[email] EMAIL_FROM koristi resend.dev u produkciji.");
      return {
        ok: false,
        code: "EMAIL_FROM_INVALID",
        error: "Email pošiljalac nije validan za produkciju. Kontaktirajte podršku.",
      };
    }
  }

  return null;
}

async function getUserEmail(userId: string): Promise<string | null> {
  const { prisma } = await import("@/lib/db");
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true },
  });
  return user?.email ?? null;
}

export async function sendNewRequestEmail(
  handymanId: string,
  requestId: string,
  variant: HandymanNewRequestNotifyVariant,
  categoryLabel: string,
  requestCity: string
) {
  const resend = getResend();
  if (!resend) return;
  const to = await getUserEmail(handymanId);
  if (!to) return;

  const { title, body } = buildHandymanNewRequestNotifyMessages(variant, categoryLabel);

  const link = `${appBaseUrl}/request/${requestId}`;
  const bodyParagraphs = body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p>${escapeHtmlText(line)}</p>`)
    .join("");

  try {
    await resend.emails.send({
      from,
      to,
      subject: title,
      html: `
        <p>Zdravo,</p>
        ${bodyParagraphs}
        <p><a href="${link}">Pogledaj zahtjev i pošalji ponudu →</a></p>
        <p><small>${escapeHtmlText(phraseUGradu(requestCity))}</small></p>
        <p>— BrziMajstor.ME</p>
      `,
    });
  } catch {
    // Silently fail - email is non-critical
  }
}

/**
 * Pošalji email korisniku o novoj ponudi.
 * Za registrovanog korisnika: requestOwnerId.
 * Za guest: requesterEmail (pozovite sendNewOfferEmailToAddress).
 */
export async function sendNewOfferEmail(
  requestOwnerId: string | null,
  requestCategory: string,
  handymanName: string,
  requesterEmail?: string | null
) {
  const resend = getResend();
  if (!resend) return;
  const to = requestOwnerId
    ? await getUserEmail(requestOwnerId)
    : requesterEmail?.trim() || null;
  if (!to) return;

  const link = `${appBaseUrl}/request`;

  try {
    await resend.emails.send({
      from,
      to,
      subject: `Nova ponuda na vaš zahtjev: ${requestCategory}`,
      html: `
        <p>Zdravo,</p>
        <p><strong>${handymanName}</strong> vam je poslao ponudu na zahtjev za <strong>${requestCategory}</strong>.</p>
        <p>Pogledajte ponude i prihvatite onu koja vam najviše odgovara.</p>
        <p><a href="${link}">Pregledaj ponude →</a></p>
        <p>— BrziMajstor.ME</p>
      `,
    });
  } catch {
    // Silently fail - email is non-critical
  }
}

export async function sendOfferAcceptedEmail(
  handymanId: string,
  requestCategory: string,
  userName: string
) {
  const resend = getResend();
  if (!resend) return;
  const to = await getUserEmail(handymanId);
  if (!to) return;

  try {
    await resend.emails.send({
      from,
      to,
      subject: `Ponuda prihvaćena: ${requestCategory}`,
      html: `
        <p>Zdravo,</p>
        <p><strong>${userName}</strong> je prihvatio vašu ponudu za <strong>${requestCategory}</strong>.</p>
        <p>Kontaktirajte korisnika i zaključite posao.</p>
        <p><a href="${appBaseUrl}/dashboard/handyman">Dashboard →</a></p>
        <p>— BrziMajstor.ME</p>
      `,
    });
  } catch {
    // Silently fail - email is non-critical
  }
}

export async function sendJobCompletedEmail(
  handymanId: string,
  requestCategory: string
) {
  const resend = getResend();
  if (!resend) return;
  const to = await getUserEmail(handymanId);
  if (!to) return;

  try {
    await resend.emails.send({
      from,
      to,
      subject: `Posao završen: ${requestCategory}`,
      html: `
        <p>Zdravo,</p>
        <p>Korisnik je označio posao <strong>${requestCategory}</strong> kao završen.</p>
        <p>Hvala što ste koristili BrziMajstor.ME!</p>
        <p>— BrziMajstor.ME</p>
      `,
    });
  } catch {
    // Silently fail - email is non-critical
  }
}

/**
 * Guest korisnik: link za praćenje zahtjeva (samo ako je ostavljen email i Resend je podešen).
 */
export async function sendGuestRequestTrackingEmail(opts: {
  toEmail?: string | null;
  category: string;
  city: string;
  title: string;
  guestPlainToken: string;
}) {
  const { toEmail, category, city, title, guestPlainToken } = opts;
  const to = toEmail?.trim();
  if (!to) return;
  const resend = getResend();
  if (!resend) return;
  const link = `${appBaseUrl}/request-access/${guestPlainToken}`;

  try {
    await resend.emails.send({
      from,
      to,
      subject: `Vaš zahtjev: ${title}`,
      html: `
        <p>Zdravo,</p>
        <p>Primili smo vaš zahtjev za <strong>${category}</strong> (${city}).</p>
        <p>Status zahtjeva i ponude možete pratiti na ovom privatnom linku:</p>
        <p><a href="${link}">Pratite zahtjev →</a></p>
        <p>Sačuvajte link — ne dijelite ga javno.</p>
        <p>— BrziMajstor.ME</p>
      `,
    });
  } catch {
    // Silently fail - email non-critical
  }
}

/**
 * Link za potvrdu emaila nakon password registracije.
 */
export async function sendPasswordResetEmail(to: string, name: string, plainToken: string) {
  const resend = getResend();
  if (!resend) return;
  const link = `${appBaseUrl}/reset-password?token=${encodeURIComponent(plainToken)}`;

  try {
    await resend.emails.send({
      from,
      to,
      subject: "Nova lozinka — BrziMajstor.ME",
      html: `
        <p>Zdravo${name ? ` ${name.split(/\s+/)[0]}` : ""},</p>
        <p>Zatražili ste reset lozinke. Postavite novu lozinku putem linka ispod.</p>
        <p><a href="${link}">Postavi novu lozinku →</a></p>
        <p>Link važi 1 sat. Ako niste vi tražili reset, zanemarite ovu poruku — lozinka ostaje ista.</p>
        <p>— BrziMajstor.ME</p>
      `,
    });
  } catch {
    // Ne otkrivati grešku klijentu; forgot-password uvijek vraća isti odgovor
  }
}

/** @returns rezultat stvarnog slanja verifikacionog maila */
export async function sendEmailVerificationEmail(
  to: string,
  name: string,
  plainToken: string
): Promise<EmailDeliveryResult> {
  const configError = getEmailConfigError();
  if (configError) {
    return configError;
  }

  const resend = getResend();
  if (!resend) {
    return {
      ok: false,
      code: "EMAIL_NOT_CONFIGURED",
      error: "Email servis trenutno nije podešen. Kontaktirajte podršku.",
    };
  }
  const link = `${appBaseUrl}/verify-email?token=${encodeURIComponent(plainToken)}`;
  const greeting = name ? `Zdravo ${name.split(/\s+/)[0]},` : "Zdravo,";
  const textBody = `${greeting}

Potvrdite email adresu kako biste nastavili korištenje naloga.

Otvorite link u pregledaču (kopirajte cijeli red ako ne radi klik):
${link}

Link važi 24 sata. Ako niste vi tražili registraciju, zanemarite ovu poruku.

— BrziMajstor.ME`;

  try {
    // Resend v4+ vraća { data, error } — ne baca izuzetak za API greške.
    const result = await resend.emails.send({
      from,
      to,
      subject: "Potvrdite email adresu — BrziMajstor.ME",
      text: textBody,
      html: `
        <p>Zdravo${name ? ` ${name.split(/\s+/)[0]}` : ""},</p>
        <p>Potvrdite email adresu kako biste nastavili korištenje naloga.</p>
        <p><a href="${link}">Potvrdi email →</a></p>
        <p>Link važi 24 sata. Ako niste vi tražili registraciju, zanemarite ovu poruku.</p>
        <p>— BrziMajstor.ME</p>
      `,
    });
    if (result.error) {
      const { error } = result;
      console.error("[email] sendEmailVerificationEmail Resend API error", {
        to,
        name: error.name,
        message: error.message,
      });
      const msg = error.message?.toLowerCase() ?? "";
      const friendly =
        error.name === "invalid_from_address" || msg.includes("from") || msg.includes("domain")
          ? "Adresa pošiljaoca (EMAIL_FROM) nije prihvaćena. Provjerite da je ista domena kao u Resend-u."
          : "Slanje emaila nije uspjelo. Pokušajte ponovo za nekoliko minuta ili kontaktirajte podršku.";
      return {
        ok: false,
        code: "EMAIL_SEND_FAILED",
        error: friendly,
      };
    }
    const resendId =
      result.data && typeof result.data === "object" && "id" in result.data
        ? String((result.data as { id: unknown }).id)
        : "";
    if (!resendId) {
      console.error("[email] sendEmailVerificationEmail Resend odgovor bez id", { to, result });
      return {
        ok: false,
        code: "EMAIL_SEND_FAILED",
        error: "Email servis nije potvrdio slanje. Pokušajte ponovo ili provjerite Resend Logs.",
      };
    }
    console.info("[email] sendEmailVerificationEmail ok", { to, resendId });
    return { ok: true };
  } catch (e) {
    console.error("[email] sendEmailVerificationEmail Resend error", {
      to,
      message: e instanceof Error ? e.message.slice(0, 300) : String(e).slice(0, 300),
    });
    return {
      ok: false,
      code: "EMAIL_SEND_FAILED",
      error: "Slanje verifikacionog emaila nije uspjelo. Pokušajte kasnije.",
    };
  }
}

export async function sendVerificationStatusEmail(
  handymanId: string,
  status: "VERIFIED" | "REJECTED"
) {
  const resend = getResend();
  if (!resend) return;
  const to = await getUserEmail(handymanId);
  if (!to) return;

  const subject =
    status === "VERIFIED"
      ? "Vaš profil je verifikovan — BrziMajstor.ME"
      : "Verifikacija profila nije odobrena — BrziMajstor.ME";

  const body =
    status === "VERIFIED"
      ? `<p>Zdravo,</p>
         <p>Čestitamo! Vaš profil na BrziMajstor.ME je <strong>verifikovan</strong>.</p>
         <p>Na vašem profilu sada se prikazuje bedž <strong>"Verifikovan"</strong> koji povećava povjerenje korisnika i šanse da dobijete posao.</p>
         <p><a href="${appBaseUrl}/dashboard/handyman">Pogledaj profil →</a></p>
         <p>— BrziMajstor.ME</p>`
      : `<p>Zdravo,</p>
         <p>Nažalost, verifikacija vašeg profila nije odobrena.</p>
         <p>Ako smatrate da je ovo greška ili imate pitanja, kontaktirajte nas na podršci.</p>
         <p><a href="${appBaseUrl}/kontakt">Kontaktirajte podršku →</a></p>
         <p>— BrziMajstor.ME</p>`;

  try {
    await resend.emails.send({ from, to, subject, html: body });
  } catch {
    // Silently fail - email is non-critical
  }
}

export async function sendNewReviewEmail(
  handymanId: string,
  rating: number,
  requestCategory: string
) {
  const resend = getResend();
  if (!resend) return;
  const to = await getUserEmail(handymanId);
  if (!to) return;

  try {
    await resend.emails.send({
      from,
      to,
      subject: `Nova recenzija: ${rating}/5 za ${requestCategory}`,
      html: `
        <p>Zdravo,</p>
        <p>Dobili ste novu recenziju (${rating}/5) za posao <strong>${requestCategory}</strong>.</p>
        <p><a href="${appBaseUrl}/dashboard/handyman">Pogledaj profil →</a></p>
        <p>— BrziMajstor.ME</p>
      `,
    });
  } catch {
    // Silently fail - email is non-critical
  }
}

export async function sendInviteEmail(
  toEmail: string,
  inviteToken: string,
  inviterName?: string | null
) {
  const resend = getResend();
  if (!resend) return;

  const configErr = getEmailConfigError();
  if (configErr) return;

  const registerLink = `${appBaseUrl}/register?invite=${inviteToken}`;
  const inviterLabel = inviterName?.trim() ? inviterName.trim() : "Korisnik BrziMajstor.ME platforme";

  try {
    await resend.emails.send({
      from,
      to: toEmail,
      subject: "Poziv za registraciju — BrziMajstor.ME",
      html: `
        <p>Zdravo,</p>
        <p><strong>${inviterLabel}</strong> vas je pozvao da se registrujete kao majstor na platformi <strong>BrziMajstor.ME</strong>.</p>
        <p>Na platformi možete primati zahtjeve od korisnika, slati ponude i graditi svoju bazu klijenata.</p>
        <p>
          <a href="${registerLink}" style="display:inline-block;padding:12px 24px;background:#2563EB;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
            Registruj se kao majstor →
          </a>
        </p>
        <p style="font-size:12px;color:#94a3b8;">Ako link ne radi, kopirajte ovu adresu u browser: ${registerLink}</p>
        <p>— BrziMajstor.ME</p>
      `,
    });
  } catch {
    // Silently fail - email is non-critical
  }
}

export async function sendHandymanWelcomeEmail(to: string, name: string) {
  const resend = getResend();
  if (!resend) return;

  const firstName = name?.trim() ? name.trim().split(/\s+/)[0] : "";

  try {
    await resend.emails.send({
      from,
      to,
      subject: "Dobrodošli na BrziMajstor.ME",
      html: `
        <p>Zdravo${firstName ? ` ${firstName}` : ""},</p>
        <p>Dobrodošli na <strong>BrziMajstor.ME</strong>! Vaša registracija kao majstor je uspješna.</p>
        <p><strong>Trenutno formiramo bazu majstora.</strong><br />Uskoro krećemo sa jačom promocijom prema korisnicima.</p>
        <p>Zato je važno da profil bude kompletan i spreman za nove upite.</p>
        <p>Sljedeći koraci:</p>
        <ol>
          <li>Potvrdite email adresu (ako još niste).</li>
          <li>Popunite profil što detaljnije (opis, kategorije, gradovi, slike).</li>
          <li>Nakon kratkog admin pregleda, profil ide u aktivan rad.</li>
        </ol>
        <p>
          <a href="${appBaseUrl}/dashboard/handyman" style="display:inline-block;padding:12px 24px;background:#2563EB;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
            Otvori dashboard →
          </a>
        </p>
        <p>Hvala što gradite svoj posao uz BrziMajstor.ME.</p>
        <p>— BrziMajstor.ME tim</p>
      `,
    });
  } catch {
    // Silently fail - email is non-critical
  }
}

export async function sendAdminDirectMessageEmail(opts: {
  to: string;
  handymanName?: string | null;
  title: string;
  body: string;
}) {
  const resend = getResend();
  if (!resend) return;

  const { to, handymanName, title, body } = opts;
  const firstName = handymanName?.trim() ? handymanName.trim().split(/\s+/)[0] : "";
  const safeTitle = escapeHtmlText(title);
  const safeBody = escapeHtmlText(body).replace(/\n/g, "<br />");

  try {
    await resend.emails.send({
      from,
      to,
      subject: title,
      html: `
        <p>Zdravo${firstName ? ` ${firstName}` : ""},</p>
        <p>Imate novu poruku od administracije platforme <strong>BrziMajstor.ME</strong>.</p>
        <p><strong>${safeTitle}</strong></p>
        <p>${safeBody}</p>
        <p>
          <a href="${appBaseUrl}/dashboard/handyman" style="display:inline-block;padding:12px 24px;background:#2563EB;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
            Otvori dashboard →
          </a>
        </p>
        <p>— BrziMajstor.ME tim</p>
      `,
    });
  } catch {
    // Silently fail - email is non-critical
  }
}

/**
 * Kupcu: majstor je uzeo njegov kontakt i javiće se. Sa dugmadima „Javio se / Nije se javio“.
 */
export async function sendContactTakenEmail(opts: {
  to?: string | null;
  customerName?: string | null;
  handymanName: string;
  handymanProfileUrl: string;
  category: string;
  city: string;
  title: string;
  requestUrl?: string | null;
  feedbackYesUrl: string;
  feedbackNoUrl: string;
}): Promise<boolean> {
  const to = opts.to?.trim();
  if (!to) return false;
  const resend = getResend();
  if (!resend) return false;
  const e = escapeHtmlText;
  const hello = opts.customerName?.trim() ? `Poštovani ${e(opts.customerName.trim())},` : "Poštovani,";
  try {
    await resend.emails.send({
      from,
      to,
      subject: `Majstor će vam se javiti — ${opts.category}, ${opts.city}`,
      html: `
        <p>${hello}</p>
        <p>Majstor <strong>${e(opts.handymanName)}</strong> je preuzeo vaš kontakt za zahtjev
        „${e(opts.title)}“ (${e(opts.category)}, ${e(opts.city)}) i javiće vam se na broj koji ste ostavili.</p>
        <p>Poziv može stići sa broja koji nemate sačuvan — javite se.</p>
        <p><a href="${opts.handymanProfileUrl}">Pogledajte profil majstora →</a></p>
        ${opts.requestUrl ? `<p><a href="${opts.requestUrl}">Pratite svoj zahtjev →</a></p>` : ""}
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0" />
        <p><strong>Kada vas majstor pozove, javite nam jednim klikom:</strong></p>
        <p>
          <a href="${opts.feedbackYesUrl}" style="display:inline-block;padding:10px 16px;background:#16a34a;color:#fff;border-radius:8px;text-decoration:none;font-weight:bold">Javio mi se ✓</a>
          &nbsp;
          <a href="${opts.feedbackNoUrl}" style="display:inline-block;padding:10px 16px;background:#f1f5f9;color:#0f172a;border-radius:8px;text-decoration:none;font-weight:bold">Još mi se niko nije javio</a>
        </p>
        <p>Srdačan pozdrav,<br/>BrziMajstor.ME</p>
      `,
    });
    return true;
  } catch {
    return false;
  }
}
