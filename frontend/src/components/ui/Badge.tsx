import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Figma: Badge (4:550) — Status: New · In progress · Shipped · Blocked. Pill h26, dot + label, bg = status @16%. */
export type BadgeStatus = "new" | "progress" | "shipped" | "blocked";

const styles: Record<BadgeStatus, string> = {
  new: "bg-indigo-500/16 text-indigo-ink",
  progress: "bg-amber-500/16 text-amber-500",
  shipped: "bg-mint-500/16 text-mint-500",
  blocked: "bg-coral-500/16 text-coral-500",
};

export function Badge({ status, children, className }: { status: BadgeStatus; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[26px] items-center gap-1.5 rounded-full px-2.5 text-label-s whitespace-nowrap",
        styles[status],
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}
