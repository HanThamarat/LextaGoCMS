import type { ReactNode } from "react";
import { roleTone } from "@/data/admin";
import { cn } from "@/lib/cn";
import type { UserRole } from "@/store/auth/types";

/** Figma: role pill (Team & Roles) — Owner lime · Admin indigo · Editor amber · Viewer muted. */
export function RoleBadge({ role, children, className }: { role: UserRole; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-label-s whitespace-nowrap",
        roleTone[role],
        className,
      )}
    >
      {children}
    </span>
  );
}
