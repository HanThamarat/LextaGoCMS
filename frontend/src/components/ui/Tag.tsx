import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Figma: Tag (4:537) — State: Default | Active */
export function Tag({
  children,
  active = false,
  className,
}: {
  children: ReactNode;
  active?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-[18px] py-2.5 text-mono-tag",
        active ? "border-lime-400 bg-lime-400 text-ink-950" : "border-ink-600 text-paper-50",
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", active ? "bg-ink-950" : "bg-lime-400")} />
      {children}
    </span>
  );
}
