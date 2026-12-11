import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Square-ish round icon button (close ✕, menu, sign out…). `label` is required — it's the accessible name. */
export function IconButton({
  label,
  children,
  variant = "ghost",
  className,
  type = "button",
  ...props
}: Omit<ComponentProps<"button">, "aria-label"> & {
  label: string;
  children: ReactNode;
  variant?: "ghost" | "outline";
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full text-ink-300 transition-colors hover:bg-ink-800 hover:text-paper-50 disabled:pointer-events-none disabled:opacity-50",
        variant === "outline" && "border border-ink-700",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
