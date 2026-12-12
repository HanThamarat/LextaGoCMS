import type { ComponentType, SVGProps } from "react";
import {
  BagIcon,
  BuildingIcon,
  CalendarIcon,
  FileTextIcon,
  FolderIcon,
  GridIcon,
  HelpIcon,
  ImageIcon,
  InboxIcon,
  PriceTagIcon,
  QuoteIcon,
  SettingsIcon,
  UsersIcon,
} from "@/components/ui/Icon";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { adminPaths } from "@/lib/site";
import type { Area } from "@/store/auth/types";

type NavKey = keyof Dictionary["admin"]["nav"]["items"];
type GroupKey = keyof Dictionary["admin"]["nav"]["groups"];

export interface AdminNavItem {
  key: NavKey;
  /** Permission area — the item is hidden when the role can't view it. Omitted = any signed-in user. */
  area?: Area;
  icon: ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;
  /** Undefined = screen not built yet (shown as "Soon"). */
  href?: (lang: string) => string;
  /** Active for nested routes too (not for the dashboard root). */
  exact?: boolean;
}

/** Project workspace sidebar (the second workspace — see AdminSidebar's switcher). */
export const workNav: Array<{ group: GroupKey; items: AdminNavItem[] }> = [
  {
    group: "work",
    items: [
      { key: "workProjects", area: "work", icon: FolderIcon, href: adminPaths.work, exact: false },
      { key: "workCalendar", area: "work", icon: CalendarIcon, href: adminPaths.workCalendar, exact: true },
    ],
  },
];

/** Figma: Admin/Sidebar (5:1180) — groups OVERVIEW / WEBSITE CONTENT / SYSTEM. */
export const adminNav: Array<{ group: GroupKey; items: AdminNavItem[] }> = [
  {
    group: "overview",
    items: [
      { key: "dashboard", area: "dashboard", icon: GridIcon, href: adminPaths.home, exact: true },
      { key: "leads", area: "leads", icon: InboxIcon, href: adminPaths.leads },
      { key: "fastworkOrders", area: "fastworkOrders", icon: BagIcon },
    ],
  },
  {
    group: "content",
    items: [
      { key: "projects", area: "projects", icon: FolderIcon, href: adminPaths.projects },
      { key: "clients", area: "projects", icon: BuildingIcon, href: adminPaths.clients },
      { key: "services", area: "services", icon: PriceTagIcon },
      { key: "blog", area: "blog", icon: FileTextIcon, href: adminPaths.blog },
      { key: "testimonials", area: "testimonialsFaq", icon: QuoteIcon },
      { key: "faq", area: "testimonialsFaq", icon: HelpIcon },
      { key: "media", area: "media", icon: ImageIcon },
    ],
  },
  {
    group: "system",
    items: [
      { key: "team", area: "team", icon: UsersIcon, href: adminPaths.team },
      { key: "settings", icon: SettingsIcon, href: adminPaths.settings },
    ],
  },
];
