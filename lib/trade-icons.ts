import type { LucideIcon } from "lucide-react";
import {
  AirVent,
  AppWindow,
  BrickWall,
  Building2,
  Drill,
  Grid3x3,
  Hammer,
  HelpCircle,
  KeyRound,
  Layers2,
  PaintRoller,
  Shovel,
  SprayCan,
  Truck,
  Wrench,
  Zap,
} from "lucide-react";
import { REQUEST_CATEGORY_FALLBACK } from "@/lib/categories";

/** Osnovni alat svakog zanata (po internal nazivu kategorije). */
export const TRADE_ICON: Record<string, LucideIcon> = {
  Vodoinstalater: Wrench,
  Električar: Zap,
  "Klima servis": AirVent,
  Keramičar: Grid3x3,
  Stolar: Hammer,
  "PVC stolarija": AppWindow,
  Bravar: KeyRound,
  Moler: PaintRoller,
  Gipsar: Layers2,
  "Moler / gipsar": PaintRoller,
  "Fasade / izolacija": Building2,
  "Grubi građevinski radovi": BrickWall,
  "Građevinski radovi": BrickWall,
  Čišćenje: SprayCan,
  "Dubinsko čišćenje": SprayCan,
  Selidbe: Truck,
  "Dvorište / bašta": Shovel,
  "Sitni kućni poslovi": Drill,
  "Sitne kućne popravke": Drill,
  [REQUEST_CATEGORY_FALLBACK]: HelpCircle,
};

export function tradeIcon(internalCategory: string): LucideIcon {
  return TRADE_ICON[internalCategory] ?? Wrench;
}
