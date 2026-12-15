"use client";

import { useQuery } from "@tanstack/react-query";

export type HandymanCreditsInfo = { balance: number; creditsRequired: boolean };

/** Saldo + da li se krediti trenutno naplaćuju (CREDITS_REQUIRED na serveru). Dijeli isti keš u headeru i donjoj navigaciji. */
export function useHandymanCredits(enabled = true) {
  return useQuery({
    queryKey: ["handyman-credits-balance"],
    enabled,
    queryFn: async (): Promise<HandymanCreditsInfo | null> => {
      const res = await fetch("/api/handyman/credits-balance", { credentials: "include" });
      const json = (await res.json()) as { ok?: boolean; balance?: number; creditsRequired?: boolean };
      if (!json.ok) return null;
      return { balance: json.balance ?? 0, creditsRequired: json.creditsRequired !== false };
    },
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}
