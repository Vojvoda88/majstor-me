import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  Coins,
  CreditCard,
  FileQuestion,
  FileText,
  FolderTree,
  Inbox,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  ScrollText,
  Settings,
  Shield,
  Tag,
  Users,
  Wrench,
} from "lucide-react";
import type { Permission } from "@/lib/admin/permissions";

export type AdminNavSection = "glavno" | "ostalo";

export type AdminNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  permission: Permission;
  section: AdminNavSection;
  mobilePriority: number;
};

/** Glavno = ono što se koristi svaki dan; ostalo je sklopljeno ispod. */
export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { href: "/admin", label: "Početak", icon: LayoutDashboard, permission: "dashboard", section: "glavno", mobilePriority: 1 },
  { href: "/admin/requests", label: "Zahtjevi", icon: FileText, permission: "requests", section: "glavno", mobilePriority: 2 },
  { href: "/admin/handymen", label: "Majstori", icon: Wrench, permission: "workers", section: "glavno", mobilePriority: 3 },
  { href: "/admin/statistika", label: "Statistika", icon: BarChart3, permission: "dashboard", section: "glavno", mobilePriority: 4 },
  { href: "/admin/moderation", label: "Na čekanju", icon: Inbox, permission: "moderation", section: "glavno", mobilePriority: 5 },
  { href: "/admin/users", label: "Korisnici", icon: Users, permission: "users", section: "ostalo", mobilePriority: 6 },
  { href: "/admin/categories", label: "Kategorije", icon: FolderTree, permission: "categories", section: "ostalo", mobilePriority: 7 },
  { href: "/admin/offers", label: "Ponude", icon: Tag, permission: "offers", section: "ostalo", mobilePriority: 8 },
  { href: "/admin/notifications", label: "Notifikacije", icon: Bell, permission: "notifications", section: "ostalo", mobilePriority: 9 },
  { href: "/admin/credits", label: "Krediti", icon: Coins, permission: "credits", section: "ostalo", mobilePriority: 10 },
  { href: "/admin/payments", label: "Plaćanja", icon: CreditCard, permission: "payments", section: "ostalo", mobilePriority: 11 },
  { href: "/admin/funnel", label: "Stari tok konverzija", icon: BarChart3, permission: "credits", section: "ostalo", mobilePriority: 12 },
  { href: "/admin/chat", label: "Poruke", icon: MessageSquare, permission: "chat", section: "ostalo", mobilePriority: 13 },
  { href: "/admin/cities", label: "Gradovi", icon: MapPin, permission: "cities", section: "ostalo", mobilePriority: 14 },
  { href: "/admin/trust-safety", label: "Povjerenje i sigurnost", icon: Shield, permission: "trust_safety", section: "ostalo", mobilePriority: 15 },
  { href: "/admin/content", label: "Sadržaj i FAQ", icon: FileQuestion, permission: "content", section: "ostalo", mobilePriority: 16 },
  { href: "/admin/settings", label: "Podešavanja", icon: Settings, permission: "settings", section: "ostalo", mobilePriority: 17 },
  { href: "/admin/audit", label: "Zapis aktivnosti", icon: ScrollText, permission: "audit_log", section: "ostalo", mobilePriority: 18 },
];
