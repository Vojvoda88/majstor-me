"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BadgeCheck, Briefcase, MapPin, Sparkles, Star } from "lucide-react";
import { displayLabelForRequestCategory } from "@/lib/categories";
import { getCategoryHeroImageForWorkerCategories } from "@/lib/category-images";
import { getDisplayImageSrc } from "@/lib/display-image-src";
import { tradeIcon } from "@/lib/trade-icons";
import type { PublicHandymanListItem } from "@/lib/handymen-listing";

type Props = { item: PublicHandymanListItem };

function isRemote(src?: string | null): boolean {
  return !!src && /^https?:\/\//i.test(src);
}

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "M") + (parts[1]?.[0] ?? "")).toUpperCase();
}

/** Kartica majstora kao „majstorska legitimacija“: naslovna slika rada, avatar, zanati sa alatom, ocjena. */
export function FeaturedHandymanTile({ item }: Props) {
  const name = item.name?.trim() || "Majstor";
  const gallery = item.firstGalleryImageUrl?.trim() || null;
  const avatar = item.avatarUrl?.trim() || null;
  const categoryImg = getCategoryHeroImageForWorkerCategories(item.categories);

  const [coverSrc, setCoverSrc] = useState<string>(gallery ?? categoryImg);
  const [avatarOk, setAvatarOk] = useState<boolean>(!!avatar);

  const isVerified = item.verifiedStatus === "VERIFIED";
  const hasReviews = (item.reviewCount ?? 0) > 0;
  const jobs = item.completedJobsCount ?? 0;

  const cityParts = (item.city ?? "")
    .split(/[,;/]+/)
    .map((x) => x.replace(/\bitd\.*$/i, "").replace(/\.+$/, "").trim())
    .filter(Boolean)
    .map((x) => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase());
  const cityLabel =
    cityParts.length === 0 ? null : cityParts.length === 1 ? cityParts[0] : `${cityParts[0]} i još ${cityParts.length - 1}`;

  const cats = item.categories.slice(0, 3);
  const moreCats = item.categories.length - cats.length;
  const bio = item.bioSnippet?.trim();

  const cover = getDisplayImageSrc(coverSrc, { width: 640 });
  const avatarSrc = avatar ? getDisplayImageSrc(avatar, { width: 160 }) : "";

  return (
    <Link
      href={`/handyman/${item.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-white shadow-[0_18px_44px_-24px_rgba(10,22,40,0.55)] ring-1 ring-slate-200/80 transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_-26px_rgba(10,22,40,0.6)] hover:ring-amber-300"
    >
      {/* naslovna slika */}
      <div className="relative h-36 w-full overflow-hidden bg-slate-200 sm:h-40">
        <Image
          src={cover}
          alt=""
          fill
          sizes="(max-width: 640px) 85vw, (max-width: 1024px) 50vw, 33vw"
          quality={70}
          unoptimized={isRemote(cover)}
          onError={() => coverSrc !== categoryImg && setCoverSrc(categoryImg)}
          className="object-cover transition duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a1628]/70 via-transparent to-transparent" />
        {isVerified ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-emerald-700 shadow-md">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
            Provjeren
          </span>
        ) : null}
        {item.isPromoted ? (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-brand-navy shadow-md">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            Top
          </span>
        ) : null}
      </div>

      <div className="relative flex flex-1 flex-col px-4 pb-4 sm:px-5 sm:pb-5">
        {/* avatar preko slike */}
        <div className="-mt-9 flex items-end justify-between gap-3">
          <span className="relative inline-flex h-[72px] w-[72px] shrink-0 overflow-hidden rounded-2xl bg-brand-navy shadow-lg ring-4 ring-white">
            {avatarOk && avatarSrc ? (
              <Image
                src={avatarSrc}
                alt={name}
                fill
                sizes="72px"
                unoptimized={isRemote(avatarSrc)}
                onError={() => setAvatarOk(false)}
                className="object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center font-display text-2xl font-extrabold text-amber-400">
                {initials(name)}
              </span>
            )}
          </span>
          <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[12px] font-bold text-slate-700">
            {hasReviews ? (
              <>
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden />
                {item.ratingAvg.toFixed(1)}
                <span className="font-medium text-slate-500">({item.reviewCount})</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden />
                Novi na sajtu
              </>
            )}
          </span>
        </div>

        <h3 className="mt-3 font-display text-[1.15rem] font-bold leading-tight text-brand-navy">{name}</h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-slate-500">
          {cityLabel ? (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-amber-600" aria-hidden />
              {cityLabel}
            </span>
          ) : null}
          {jobs > 0 ? (
            <span className="inline-flex items-center gap-1">
              <Briefcase className="h-3.5 w-3.5 text-amber-600" aria-hidden />
              {jobs} poslova
            </span>
          ) : null}
        </p>

        {cats.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {cats.map((c) => {
              const Icon = tradeIcon(c);
              return (
                <li
                  key={c}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 py-1 pl-1 pr-2 text-[12px] font-bold text-amber-900 ring-1 ring-amber-200/70"
                >
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-amber-400 text-brand-navy">
                    <Icon className="h-3 w-3" strokeWidth={2.6} aria-hidden />
                  </span>
                  {displayLabelForRequestCategory(c)}
                </li>
              );
            })}
            {moreCats > 0 ? (
              <li className="inline-flex items-center rounded-lg bg-slate-100 px-2 text-[12px] font-bold text-slate-600">+{moreCats}</li>
            ) : null}
          </ul>
        ) : null}

        {bio ? <p className="mt-3 line-clamp-2 text-[13.5px] leading-relaxed text-slate-600">{bio}</p> : null}

        <span className="mt-auto pt-4">
          <span className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-brand-navy text-[14px] font-bold text-white transition group-hover:bg-amber-400 group-hover:text-brand-navy">
            Pogledaj profil
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
          </span>
        </span>
      </div>
    </Link>
  );
}
