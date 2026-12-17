import { Prisma } from "@prisma/client";
import { requireAdminPermission } from "@/lib/admin/auth";
import { notFound } from "next/navigation";
import { fillCoverClass } from "@/lib/image-fill-class";
import Link from "next/link";
import { HandymanDecisionBar, HandymanMoreActions } from "./handyman-decision";
import { DeleteUserButton } from "./delete-user-button";
import { AdminSendHandymanMessage } from "./admin-send-handyman-message";
import { AdminBypassAttemptForm } from "./admin-bypass-attempt-form";
import { AdminHandymanProfileModeration } from "@/components/admin/admin-handyman-profile-moderation";
import { AdminRouteLoadError } from "@/lib/admin/admin-ssr-fallback";
import { hasPermission } from "@/lib/admin/permissions";
import { prismaErrorCode } from "@/lib/admin/admin-ssr-params";
import Image from "next/image";

export const dynamic = "force-dynamic";

function isRemoteImage(src?: string | null): boolean {
  return !!src && /^https?:\/\//i.test(src);
}

export default async function AdminHandymanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { adminRole } = await requireAdminPermission("workers");
  const { id } = await params;

  let user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    city: string | null;
    suspendedAt: Date | null;
    bannedAt: Date | null;
    handymanProfile: {
      verifiedStatus: string;
      workerStatus: string;
      cities: string[];
      avatarUrl: string | null;
      galleryImages: string[];
      viberPhone: string | null;
      whatsappPhone: string | null;
      creditsBalance: number;
      completedJobsCount: number;
      ratingAvg: number;
      reviewCount: number;
      bio: string | null;
      workerCategories: { category: { name: string } }[];
    } | null;
    offers: {
      id: string;
      requestId: string;
      status: string;
      request: { id: string; category: string; city: string };
    }[];
    _count: { offers: number; contactUnlocks: number };
  } | null = null;

  let creditTx: {
    id: string;
    createdAt: Date;
    type: string;
    amount: number;
    balanceAfter: number;
  }[] = [];

  try {
    const { prisma } = await import("@/lib/db");
    console.info("[AdminHandymanDetailSSR] query_user_start", { id });

    user = await prisma.user.findUnique({
      where: { id, role: "HANDYMAN" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        city: true,
        suspendedAt: true,
        bannedAt: true,
        handymanProfile: {
          select: {
            verifiedStatus: true,
            workerStatus: true,
            cities: true,
            avatarUrl: true,
            galleryImages: true,
            viberPhone: true,
            whatsappPhone: true,
            creditsBalance: true,
            completedJobsCount: true,
            ratingAvg: true,
            reviewCount: true,
            bio: true,
            workerCategories: {
              select: { category: { select: { name: true } } },
            },
          },
        },
        offers: {
          take: 10,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            requestId: true,
            status: true,
            request: { select: { id: true, category: true, city: true } },
          },
        },
        _count: {
          select: { offers: true, contactUnlocks: true },
        },
      },
    });

    console.info("[AdminHandymanDetailSSR] query_user_ok", { id, found: !!user });

    if (user?.handymanProfile) {
      console.info("[AdminHandymanDetailSSR] query_credit_tx_start", { id });
      creditTx = await prisma.creditTransaction.findMany({
        where: { handymanId: id },
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          id: true,
          createdAt: true,
          type: true,
          amount: true,
          balanceAfter: true,
        },
      });
      console.info("[AdminHandymanDetailSSR] query_credit_tx_ok", { id, n: creditTx.length });
    }
  } catch (e) {
    const code = prismaErrorCode(e);
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[AdminHandymanDetailSSR] fatal", {
      id,
      phase: "page_data",
      prismaCode: code,
      message: msg,
      stack: e instanceof Error ? e.stack : undefined,
      prismaMeta: e instanceof Prisma.PrismaClientKnownRequestError ? e.meta : undefined,
    });
    return (
      <AdminRouteLoadError
        routeTitle="Majstor"
        cardTitle="Učitavanje majstora nije uspjelo"
        logPrefix="[AdminHandymanDetailSSR]"
        message={msg}
        code={code}
        snapshot={{ id }}
        resetHref="/admin/handymen"
        resetLabel="Nazad na listu majstora"
      />
    );
  }

  if (!user?.handymanProfile) notFound();

  const canModerateProfile = hasPermission(adminRole, "workers_write");
  const hp = user.handymanProfile;
  const categories = hp.workerCategories.map((wc) => wc.category.name);
  const ratingDisplay = Number(hp.ratingAvg ?? 0).toFixed(1);
  const isPending = hp.workerStatus === "PENDING_REVIEW";
  const isBanned = hp.workerStatus === "BANNED" || !!user.bannedAt;
  const isSuspended = !isBanned && (hp.workerStatus === "SUSPENDED" || !!user.suspendedAt);
  const isVerified = hp.verifiedStatus === "VERIFIED";
  const status = isPending
    ? { label: "Čeka odobrenje", cls: "bg-amber-100 text-amber-800" }
    : isBanned
      ? { label: "Zabranjen", cls: "bg-red-100 text-red-700" }
      : isSuspended
        ? { label: "Pauziran", cls: "bg-slate-200 text-slate-700" }
        : null;
  const phone = user.phone ?? null;
  const viber = hp.viberPhone ?? phone;
  const wa = hp.whatsappPhone ?? phone;
  const digits = (v: string | null) => {
    const d = (v ?? "").replace(/\D/g, "").replace(/^00/, "");
    if (d.startsWith("0")) return `382${d.slice(1)}`;
    if (d.length === 8 && d.startsWith("6")) return `382${d}`;
    return d;
  };
  const initials = (user.name ?? "M").split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
  const pill = "inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-bold";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href="/admin/handymen" className="text-sm font-medium text-[#2563EB] hover:underline">
        ← Svi majstori
      </Link>

      {/* 1. Ko je majstor */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-start gap-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-brand-navy text-xl font-extrabold text-amber-400">
            {hp.avatarUrl ? (
              <Image src={hp.avatarUrl} alt="" fill className={fillCoverClass()} sizes="64px" unoptimized={isRemoteImage(hp.avatarUrl)} />
            ) : (
              <span className="flex h-full w-full items-center justify-center">{initials}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {status ? <span className={`rounded-full px-3 py-1 text-xs font-bold ${status.cls}`}>{status.label}</span> : null}
              {isVerified ? <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">Provjeren</span> : null}
            </div>
            <h1 className="mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">{user.name}</h1>
            <p className="text-sm text-slate-600">{user.city ?? hp.cities[0] ?? "bez grada"}</p>
          </div>
        </div>

        {categories.length ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <span key={c} className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">{c}</span>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm font-semibold text-red-600">Nije izabrao nijednu uslugu.</p>
        )}

        <details className="group relative mt-4">
          <summary className="inline-flex h-11 cursor-pointer list-none items-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white hover:bg-slate-800">
            Kontakt <span className="text-xs transition group-open:rotate-180">▾</span>
          </summary>
          <div className="mt-2 grid gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg sm:max-w-xs">
            {phone ? <a href={`tel:${phone}`} className={`${pill} justify-between bg-slate-100 text-slate-900`}>Pozovi <span className="font-semibold text-slate-500">{phone}</span></a> : null}
            {viber ? <a href={`viber://chat?number=%2B${digits(viber)}`} className={`${pill} bg-[#7360f2] text-white`}>Viber</a> : null}
            {wa ? <a href={`https://wa.me/${digits(wa)}`} target="_blank" rel="noreferrer" className={`${pill} bg-[#25D366] text-white`}>WhatsApp</a> : null}
            {user.email ? <a href={`mailto:${user.email}`} className={`${pill} bg-slate-100 text-slate-900`}>Email</a> : null}
          </div>
        </details>

        <p className="mt-3 text-sm text-slate-600">
          {user._count.contactUnlocks > 0
            ? <>Uzeo kontakt kupca za <b className="text-slate-900">{user._count.contactUnlocks}</b> {user._count.contactUnlocks === 1 ? "posao" : "poslova"}</>
            : <>Još nije uzeo nijedan posao</>}
          {hp.reviewCount > 0 ? <> · ocjena <b className="text-slate-900">{ratingDisplay}</b></> : null}
        </p>
      </section>

      {/* 2. Odluka — odmah na vrhu */}
      {isBanned && canModerateProfile ? (
        <HandymanDecisionBar handymanId={id} undo />
      ) : isPending && canModerateProfile ? (
        <HandymanDecisionBar handymanId={id} />
      ) : null}

      {/* 3. Profil: opis i slike (možeš izmijeniti ili skloniti sliku) */}
      {canModerateProfile ? (
        <AdminHandymanProfileModeration
          handymanId={id}
          initialBio={hp.bio}
          avatarUrl={hp.avatarUrl}
          galleryImages={hp.galleryImages}
        />
      ) : hp.bio ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm">{hp.bio}</section>
      ) : null}

      {/* 4. Ostalo */}
      <details className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <summary className="cursor-pointer list-none text-sm font-bold text-slate-700">
          Ostale opcije <span className="font-normal text-slate-500">(gradovi, poruka na sajtu, pauza, zabrana, brisanje)</span>
        </summary>
        <div className="mt-4 space-y-5">
          {!isPending && canModerateProfile ? (
            <HandymanMoreActions handymanId={id} verified={isVerified} suspended={isSuspended} banned={isBanned} />
          ) : null}
          <div className="text-sm">
            <p className="font-bold text-slate-800">Gradovi u kojima radi</p>
            <p className="mt-1 text-slate-600">{hp.cities.length ? hp.cities.join(", ") : "—"}</p>
          </div>
          <div id="poruka-na-sajtu">
            <p className="mb-2 text-sm font-bold text-slate-800">Poruka majstoru na sajtu</p>
            <AdminSendHandymanMessage handymanId={id} />
          </div>
          <AdminBypassAttemptForm handymanId={id} />
          {user.offers.length > 0 ? (
            <div className="text-sm">
              <p className="font-bold text-slate-800">Poslovi na koje se javio</p>
              <ul className="mt-1 space-y-1">
                {user.offers.map((o) => (
                  <li key={o.id}>
                    <Link href={`/admin/requests/${o.requestId}`} className="text-[#2563EB] hover:underline">
                      {o.request.category} – {o.request.city}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <DeleteUserButton userId={id} label="Obriši nalog majstora" />
        </div>
      </details>
    </div>
  );
}
