import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { guestPlainTokenMatchesHash } from "@/lib/guest-request-token";
import { requestDetailInclude } from "@/lib/requests/request-detail-include";
import { SiteHeader } from "@/components/layout/site-header";
import { RequestDetailView } from "@/components/request/request-detail-view";
import { isApprovedForHandymen } from "@/lib/request-approval-gates";
import { getSiteUrl } from "@/lib/site-url";

/** Pregled linka u Viberu/WhatsAppu: naslov posla + slika, a klik vodi baš na ovaj zahtjev (ne na početnu). */
export async function generateMetadata({ params }: { params: Promise<{ id: string; locale?: string }> }): Promise<Metadata> {
  const { id, locale } = await params;
  const base = getSiteUrl().replace(/\/$/, "");
  const url = `${base}/${locale ?? "sr"}/request/${id}`;
  let title = "Novi posao na BrziMajstor.ME";
  let description = "Majstore, posao te čeka — pogledaj i javi se kupcu.";
  try {
    const { prisma } = await import("@/lib/db");
    const r = await prisma.request.findUnique({ where: { id }, select: { category: true, city: true, title: true } });
    if (r) {
      const cat = r.category === "Ne vidim svoju uslugu" ? "Posao" : r.category;
      title = `Novi posao: ${cat}, ${r.city}`;
      description = r.title ? `„${r.title.slice(0, 90)}“ — majstore, javi se kupcu.` : description;
    }
  } catch {
    /* pregled linka nije bitan za rad stranice */
  }
  const image = `${base}/images/og/novi-posao.jpg`;
  return {
    title,
    description,
    robots: { index: false, follow: false },
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "BrziMajstor.ME", type: "website", images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export const dynamic = "force-dynamic";

export default async function RequestDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { id } = await params;
  const { token } = await searchParams;
  const session = await auth();

  const { prisma } = await import("@/lib/db");
  const req = await prisma.request.findUnique({
    where: { id },
    include: requestDetailInclude,
  });

  if (!req) notFound();

  const isOwner =
    (req.userId && session?.user?.id === req.userId) ||
    (!req.userId && guestPlainTokenMatchesHash(token, req.guestAccessTokenHash));
  const isAdmin = session?.user?.role === "ADMIN";
  const canPubliclyView = isApprovedForHandymen({
    status: req.status,
    adminStatus: req.adminStatus,
    deletedAt: req.deletedAt,
  });
  if (!isOwner && !isAdmin && !canPubliclyView) {
    if (req.userId && !session?.user?.id) {
      redirect(`/login?callbackUrl=${encodeURIComponent(`/request/${id}`)}`);
    }
    notFound();
  }

  return (
    <div className="min-h-screen bg-brand-page">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <RequestDetailView
          req={req}
          session={session}
          isOwner={isOwner}
          guestAccessTokenPlain={isOwner && !req.userId ? token : undefined}
        />
      </div>
    </div>
  );
}
