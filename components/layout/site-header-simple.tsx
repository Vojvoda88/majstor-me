"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { MobileNavSimple } from "./mobile-nav-simple";
import { useUiLanguage } from "@/lib/i18n/ui-language";
import { t } from "@/lib/i18n/messages";

export function SiteHeaderSimple() {
  const locale = useUiLanguage();
  return (
    <header className="sticky top-0 z-50 border-b border-[#E2E8F0] bg-white/95 backdrop-blur">
      <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="inline-flex items-center gap-1 text-xl font-bold tracking-tight text-[#0F172A]">
          <Image
            src="/brand/worker-cutout-transparent.png"
            alt=""
            width={64}
            height={64}
            className="-mr-1 h-[2.1em] w-[2.1em] min-h-[42px] min-w-[42px] shrink-0 object-contain brightness-0 saturate-0"
            aria-hidden
          />
          <span>BrziMajstor.ME</span>
        </Link>
        <nav className="hidden items-center gap-2 md:flex">
          <Link href="/login" data-testid="nav-prijava">
            <Button variant="ghost" size="sm">{t(locale, "navigation.login", "Prijava")}</Button>
          </Link>
          <Link href="/register">
            <Button size="sm">{t(locale, "navigation.register", "Registracija")}</Button>
          </Link>
        </nav>
        <MobileNavSimple />
      </div>
    </header>
  );
}
