"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { stripLocalePrefix } from "@/lib/i18n/config";

const ServiceWorkerRegister = dynamic(
  () => import("@/components/pwa/service-worker-register").then((m) => m.ServiceWorkerRegister),
  { ssr: false }
);
const InstallCTA = dynamic(() => import("@/components/pwa/install-cta").then((m) => m.InstallCTA), {
  ssr: false,
});
const LanguageSwitcher = dynamic(
  () => import("@/components/layout/google-translate").then((m) => m.LanguageSwitcher),
  { ssr: false }
);
const SiteVisitTracker = dynamic(
  () => import("@/components/analytics/site-visit-tracker").then((m) => m.SiteVisitTracker),
  { ssr: false }
);
const GlobalRequestStickyCta = dynamic(
  () => import("@/components/layout/GlobalRequestStickyCta").then((m) => m.GlobalRequestStickyCta),
  { ssr: false }
);

/**
 * Nije kritično za prvi paint: odlažemo mount globalnih client widgeta dok browser ne uhvati predah.
 * Time smanjujemo JS work u startupu na mobile uređajima.
 */
export function DeferredGlobalUi() {
  const [ready, setReady] = useState(false);
  const pathname = usePathname() || "/";
  /** Na formularu zahtjeva ništa ne smije da prekriva polja (install popup, jezik). */
  const isRequestForm = stripLocalePrefix(pathname).startsWith("/request/create");

  useEffect(() => {
    let cancelled = false;
    const activate = () => {
      if (!cancelled) setReady(true);
    };
    const w = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(activate, { timeout: 1500 });
      return () => {
        cancelled = true;
        if (typeof w.cancelIdleCallback === "function") w.cancelIdleCallback(id);
      };
    }

    const timer = window.setTimeout(activate, 1200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <>
      <GlobalRequestStickyCta />
      {ready ? (
        <>
          <ServiceWorkerRegister />
          <SiteVisitTracker />
          {isRequestForm ? null : <InstallCTA />}
          {isRequestForm ? null : <LanguageSwitcher />}
        </>
      ) : null}
    </>
  );
}
