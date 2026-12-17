import { auth } from "@/lib/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { HandymanProfileForm } from "./handyman-profile-form";
import { calcProfileCompletion } from "@/lib/handyman-onboarding";
import { OnboardingBanner } from "@/components/handyman/onboarding-banner";
import { DeleteMyAccount } from "@/components/account/delete-my-account";
import { mapHandymanProfileForClient } from "@/lib/handyman-profile-for-client";
import { isHandymanAiSuggestConfigured } from "@/lib/ai-handyman-suggest";
import { headers } from "next/headers";
import { LOCALE_HEADER, normalizeLocale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/messages";
import { isCreditsRequired } from "@/lib/credits";

export const dynamic = "force-dynamic";

export default async function HandymanProfilePage() {
  const session = await auth();
  const locale = normalizeLocale(headers().get(LOCALE_HEADER));
  if (!session) redirect("/login");
  if (session.user.role !== "HANDYMAN") redirect("/");

  const { prisma } = await import("@/lib/db");
  const [profileRaw, user] = await Promise.all([
    prisma.handymanProfile.findUnique({
      where: { userId: session.user.id },
      include: { workerCategories: { include: { category: true } } },
    }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { phone: true },
    }),
  ]);
  const profileData = mapHandymanProfileForClient(profileRaw, user?.phone);

  const onboarding = calcProfileCompletion(profileData, user);
  const aiSuggestEnabled = isHandymanAiSuggestConfigured();

  return (
    <div className="container mx-auto max-w-lg px-4 py-8">
      <h1 className="page-title">{t(locale, "profile.title", "Profil majstora")}</h1>
      <p className="page-description">
        {t(locale, "profile.intro", "Popunite profil onim redom kako bi ga klijent najlakše razumio: osnovni podaci, detalji usluge, galerija i opis.")}
      </p>
      <div className="mb-6 mt-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
        <p className="text-sm font-semibold text-slate-900">Brzi vodič za majstore</p>
        <div className="mt-2 flex flex-wrap gap-3 text-sm">
          <Link href="/kako-radi-majstori" className="font-semibold text-blue-700 underline underline-offset-2">
            Kako radi za majstore
          </Link>
          {isCreditsRequired() && (
            <Link href="/kako-radi-majstori#krediti" className="font-semibold text-blue-700 underline underline-offset-2">
              Kako rade krediti
            </Link>
          )}
        </div>
      </div>
      {(profileRaw?.workerCategories.length ?? 0) === 0 ? (
        <div className="mb-6 mt-4 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4">
          <p className="text-base font-extrabold text-slate-900">Prvo izaberite usluge koje radite</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">
            Bez izabrane usluge ne dobijate nijedan posao. Označite šta radite u polju „Usluge“ ispod i sačuvajte profil.
          </p>
        </div>
      ) : null}
      {onboarding.percent < 100 && (
        <OnboardingBanner percent={onboarding.percent} steps={onboarding.steps} className="mb-6" />
      )}
      <HandymanProfileForm
        profile={profileData}
        userName={session.user.name}
        aiSuggestEnabled={aiSuggestEnabled}
      />
      <div className="mt-10">
        <DeleteMyAccount />
      </div>
    </div>
  );
}
