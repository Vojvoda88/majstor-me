"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Star,
  User,
} from "lucide-react";
import { displayLabelForRequestCategory } from "@/lib/categories";
import { getCategoryHeroImageForWorkerCategories } from "@/lib/category-images";
import { AVATAR_IMAGE_FALLBACK } from "@/lib/homepage-data";
import { getDisplayImageSrc } from "@/lib/display-image-src";
import { fillCoverClass } from "@/lib/image-fill-class";
import type { PublicHandymanListItem } from "@/lib/handymen-listing";

type Props = { item: PublicHandymanListItem };

type ImgLayer = "gallery" | "avatar" | "category" | "generic" | "placeholder";

function isRemoteImage(src?: string | null): boolean {
  return !!src && /^https?:\/\//i.test(src);
}

export function FeaturedHandymanTile({ item }: Props) {
  const displayName = item.name?.trim() || "Majstor";
  const gallery = item.firstGalleryImageUrl?.trim();
  const avatar = item.avatarUrl?.trim();
  const categoryHeroUrl = getCategoryHeroImageForWorkerCategories(item.categories);

  const isVerified = item.verifiedStatus === "VERIFIED";
  const isPremium = item.isPromoted === true;
  const hasReviews = (item.reviewCount ?? 0) > 0;
  const jobs = item.completedJobsCount ?? 0;

  const initialLayer = (): ImgLayer => {
    if (gallery) return "gallery";
    if (avatar) return "avatar";
    return "category";
  };

  const [layer, setLayer] = useState<ImgLayer>(initialLayer);

  const rawSrc =
    layer === "gallery" && gallery
      ? gallery
      : layer === "avatar" && avatar
        ? avatar
        : layer === "category"
          ? categoryHeroUrl
          : layer === "generic"
            ? AVATAR_IMAGE_FALLBACK
            : "";
  const src = rawSrc ? getDisplayImageSrc(rawSrc, { width: 640 }) : "";

  const categoryLabels = item.categories.map(displayLabelForRequestCategory).filter(Boolean);
  const bioSnippet = item.bioSnippet?.trim();

  const handleError = () => {
    if (layer === "gallery" && avatar) {
      setLayer("avatar");
      return;
    }
    if (layer === "gallery" || layer === "avatar") {
      setLayer("category");
      return;
    }
    if (layer === "category") {
      setLayer("generic");
      return;
    }
    if (layer === "generic") {
      setLayer("placeholder");
    }
  };

  const cityParts = (item.city ?? "")
    .split(/[,;/]+/)
    .map((c) => c.replace(/\bitd\.*$/i, "").replace(/\.+$/, "").trim())
    .filter(Boolean)
    .map((c) => c.charAt(0).toUpperCase() + c.slice(1).toLowerCase());
  const cityLabel =
    cityParts.length === 0 ? null : cityParts.length === 1 ? cityParts[0] : `${cityParts[0]} +${cityParts.length - 1}`;

  return (
    <Link
      href={`/handyman/${item.id}`}
      className="group flex h-full gap-3.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_8px_24px_-18px_rgba(15,23,42,0.35)] transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_16px_36px_-20px_rgba(30,64,175,0.35)] sm:p-4"
    >
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-28 sm:w-28">
        {layer === "placeholder" ? (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-600 to-blue-800 text-2xl font-bold text-white">
            {displayName.charAt(0).toUpperCase() || <User className="h-8 w-8" aria-hidden />}
          </div>
        ) : (
          <Image
            src={src}
            alt={displayName}
            fill
            className={fillCoverClass("object-center transition duration-500 group-hover:scale-[1.04]")}
            sizes="112px"
            quality={70}
            unoptimized={isRemoteImage(src)}
            onError={handleError}
          />
        )}
        {isPremium ? (
          <span className="absolute left-1 top-1 inline-flex items-center gap-0.5 rounded-full bg-amber-400 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-900">
            <Award className="h-2.5 w-2.5" aria-hidden />
            Top
          </span>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start gap-1.5">
          <span className="line-clamp-1 font-display text-base font-bold leading-snug text-slate-900 sm:text-[17px]">
            {displayName}
          </span>
          {isVerified ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-label="Verifikovan majstor" />
          ) : null}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
          {cityLabel ? <span className="font-semibold text-slate-600">📍 {cityLabel}</span> : null}
          {hasReviews ? (
            <span className="inline-flex items-center gap-0.5 font-semibold text-slate-700">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden />
              {item.ratingAvg.toFixed(1)} ({item.reviewCount})
            </span>
          ) : null}
          {jobs > 0 ? <span>{jobs}+ poslova</span> : null}
        </div>
        {categoryLabels.length > 0 ? (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {categoryLabels.slice(0, 3).map((c) => (
              <span key={c} className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                {c}
              </span>
            ))}
            {categoryLabels.length > 3 ? (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                +{categoryLabels.length - 3}
              </span>
            ) : null}
          </div>
        ) : null}
        {bioSnippet ? <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-slate-600">{bioSnippet}</p> : null}
        <span className="mt-auto inline-flex items-center gap-1 pt-1.5 text-xs font-bold text-blue-700">
          Pogledaj profil
          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
