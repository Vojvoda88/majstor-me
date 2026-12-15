"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackSiteVisit } from "@/lib/visitor-analytics";

const SKIP = /^\/(?:[a-z]{2}\/)?(admin|dashboard|api)(\/|$)/;

/** Jedna posjeta po sesiji pregledača (bez admina i kontrolnih tabli). */
export function SiteVisitTracker() {
  const pathname = usePathname() || "/";
  useEffect(() => {
    if (SKIP.test(pathname)) return;
    if (/bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent)) return;
    trackSiteVisit(pathname);
    // samo prva stranica u sesiji
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
