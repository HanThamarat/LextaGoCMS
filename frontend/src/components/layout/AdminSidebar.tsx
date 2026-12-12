"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "@/components/admin/SignOutButton";
import { SidebarItem } from "@/components/admin/SidebarItem";
import { Avatar } from "@/components/ui/Avatar";
import { Logo } from "@/components/ui/Logo";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";
import { adminNav, workNav } from "@/data/adminNav";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { cn } from "@/lib/cn";
import { adminPaths } from "@/lib/site";
import { selectSession } from "@/store/auth/authSlice";
import { useListLeadsQuery } from "@/store/leads/leadsApi";
import { useAppSelector } from "@/store/hooks";

/**
 * Figma: Admin/Sidebar (5:1180) — 260 wide, ink-900. Items the role can't view are hidden;
 * screens that aren't built yet show "Soon". Footer: user, sign out.
 */
export function AdminSidebar({
  locale,
  t,
  roles,
  onNavigate,
  className,
}: {
  locale: Locale;
  t: Dictionary["admin"]["nav"];
  roles: Dictionary["auth"]["roles"];
  /** Called after a link is followed (closes the mobile drawer). */
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = usePathname();
  const session = useAppSelector(selectSession);
  const permissions = session?.permissions ?? {};
  // "New brief" count on the Leads item (shares the board's cache for "All sources")
  const { data: board } = useListLeadsQuery(undefined, { skip: !permissions.leads });
  const inWork = pathname.includes("/admin/work");
  const nav = inWork ? workNav : adminNav;
  const canWork = !!permissions.work;
  const newLeads = board?.leads.filter((x) => x.stage === "new").length ?? 0;

  return (
    <nav aria-label={t.label} className={cn("flex h-full flex-col bg-ink-900", className)}>
      <div className="px-6 pt-6 pb-5 compact:px-4 compact:pt-4 compact:pb-3">
        <Link href={adminPaths.home(locale)} onClick={onNavigate} className="inline-flex">
          <Logo badge="ADMIN" />
        </Link>
      </div>

      {canWork && <WorkspaceSwitcher current={inWork ? "work" : "cms"} locale={locale} t={t.workspaces} onNavigate={onNavigate} />}

      <div data-lenis-prevent className="flex flex-1 flex-col gap-5 compact:gap-3 overflow-y-auto px-4 pb-4">
        {nav.map(({ group, items }) => {
          const visible = items.filter((item) => !item.area || permissions[item.area]);
          if (visible.length === 0) return null;
          return (
            <div key={group} className="flex flex-col gap-1">
              <p className="pb-1 text-mono-tag text-ink-400">{t.groups[group]}</p>
              <ul className="flex flex-col gap-1 compact:gap-0.5">
                {visible.map((item) => {
                  const href = item.href?.(locale);
                  // The all-projects calendar lives under /work too, but belongs to its own item
                  const active = href
                    ? item.exact
                      ? pathname === href
                      : pathname.startsWith(href) && !(item.key === "workProjects" && pathname === adminPaths.workCalendar(locale))
                    : false;
                  const Icon = item.icon;
                  return (
                    <li key={item.key}>
                      <SidebarItem
                        icon={<Icon size={20} />}
                        label={t.items[item.key]}
                        href={href}
                        active={active}
                        badge={item.key === "leads" ? newLeads : undefined}
                        soonLabel={t.soon}
                        onNavigate={onNavigate}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-4 border-t border-ink-700 px-4 py-4 compact:py-3">
        {session && (
          <div className="flex items-center gap-3">
            <Avatar name={session.user.name} size={40} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-label-m text-paper-50">{session.user.name}</p>
              <p className="text-body-s text-ink-400">{roles[session.user.role]}</p>
            </div>
            <SignOutButton locale={locale} label={t.signOut} compact />
          </div>
        )}
      </div>
    </nav>
  );
}
