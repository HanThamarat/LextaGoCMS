import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Source / status filter pill (Figma Leads: "All sources" paper-filled when on, outlined otherwise). `aria-pressed` carries the state. */
export function FilterChip({
  active,
  className,
  type = "button",
  ...props
}: Omit<ComponentProps<"button">, "aria-pressed"> & { active: boolean }) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={cn(
        "inline-flex h-9 compact:h-7 items-center rounded-full border px-4 compact:px-3 text-label-s transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400",
        active ? "border-paper-50 bg-paper-50 text-ink-950" : "border-ink-600 text-paper-50 hover:bg-ink-800",
        className,
      )}
      {...props}
    />
  );
}
