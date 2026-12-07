"use client";

import { useEffect } from "react";

/** Postavlja <html lang> prema jeziku iz URL-a (root layout je statičan i uvijek kreće sa sr). */
export function HtmlLangSync({ lang }: { lang: string }) {
  useEffect(() => {
    if (document.documentElement.lang !== lang) {
      document.documentElement.lang = lang;
    }
  }, [lang]);
  return null;
}
