import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { FeedbackThanks } from "./feedback-thanks";

export const metadata: Metadata = {
  title: "Hvala na odgovoru",
  robots: { index: false, follow: false },
};

export default function HvalaNaOdgovoruPage() {
  return (
    <main className="min-h-screen bg-brand-page">
      <PublicHeader />
      <div className="mx-auto max-w-lg px-4 pb-16 pt-24 text-center md:pt-32">
        <Suspense fallback={null}>
          <FeedbackThanks />
        </Suspense>
      </div>
    </main>
  );
}
