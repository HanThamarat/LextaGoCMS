import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Figma: Admin/Sidebar Item (5:1179) — State: Default | Active. 44px row, icon + Label/M (+ count badge).
 * Without `href` it renders as a dimmed, disabled row ("Soon" in the tooltip + for screen readers).
 */
export function SidebarItem({
  icon,
  label,
  href,
  active = false,
  badge,
  soonLabel,
  onNavigate,
}: {
  icon: ReactNode;
  label: string;
  href?: string;
  active?: boolean;
  badge?: number;
  soonLabel: string;
  onNavigate?: () => void;
}) {
  const classes = cn(
    "flex h-11 compact:h-8 items-center gap-3 compact:gap-2.5 rounded-md px-3 text-label-m transition-colors",
    active ? "bg-indigo-500 text-white" : "text-ink-200",
    href && !active && "hover:bg-ink-800 hover:text-paper-50",
    !href && "cursor-default text-ink-500",
  );
  const content = (
    <>
      <span className={cn("shrink-0", active ? "text-white" : href ? "text-ink-300" : "text-ink-500")}>{icon}</span>
      <span className="flex-1 truncate">{label}</span>
      {badge ? (
        <span className="grid h-6 min-w-6 place-items-center rounded-full bg-lime-400 px-1.5 text-label-s text-on-lime">
          {badge}
        </span>
      ) : null}
      {!href && <span className="sr-only">({soonLabel})</span>}
    </>
  );
  if (!href) {
    return (
      <span aria-disabled title={soonLabel} className={classes}>
        {content}
      </span>
    );
  }
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={classes} onClick={onNavigate}>
      {content}
    </Link>
  );
}
