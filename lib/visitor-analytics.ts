"use client";

import { trackFunnel } from "@/lib/track-funnel";
import type { FunnelEventType } from "@/lib/funnel-events";

const VISITOR_KEY = "bm:vid";

/** Anonimni ID uređaja (bez ličnih podataka) — za broj jedinstvenih posjetilaca. */
export function getVisitorId(): string {
  try {
    let id = window.localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      window.localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return "anon";
  }
}

function deviceType(): "mobile" | "desktop" {
  return window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop";
}

function referrerHost(): string {
  try {
    if (!document.referrer) return "direktno";
    const host = new URL(document.referrer).hostname.replace(/^www\./, "");
    if (host === window.location.hostname.replace(/^www\./, "")) return "interno";
    return host;
  } catch {
    return "nepoznato";
  }
}

/** Šalje događaj najviše jednom po sesiji pregledača (sessionStorage). */
export function trackOncePerSession(event: FunnelEventType, extra?: Record<string, string | number | boolean | undefined>) {
  try {
    const key = `bm:ev:${event}`;
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "1");
  } catch {
    /* privatni režim — ipak pošalji */
  }
  trackFunnel(event, { vid: getVisitorId(), device: deviceType(), ...extra });
}

export function trackSiteVisit(pathname: string) {
  trackOncePerSession("site_visit", { landing: pathname.slice(0, 120), ref: referrerHost() });
}
