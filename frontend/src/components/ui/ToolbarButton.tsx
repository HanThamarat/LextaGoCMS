import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Editor toolbar / bubble-menu button (Figma: B I U ⛓ …). Toggle state via `pressed` (aria-pressed);
 * `label` is the accessible name and tooltip. `tone="light"` is for the white selection bubble.
 */
export function ToolbarButton({
  label,
  pressed,
  tone = "dark",
  className,
  children,
  type = "button",
  ...props
}: Omit<ComponentProps<"button">, "aria-label" | "aria-pressed"> & {
  label: string;
  pressed?: boolean;
  tone?: "dark" | "light";
  children: ReactNode;
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      // keep the editor selection when clicking the button
      onMouseDown={(e) => e.preventDefault()}
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-sm transition-colors disabled:pointer-events-none disabled:opacity-40",
        "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-400",
        tone === "dark"
          ? pressed
            ? "bg-indigo-500/25 text-indigo-300"
            : "text-ink-300 hover:bg-ink-700 hover:text-paper-50"
          : pressed
            ? "bg-ink-200 text-ink-950"
            : "text-ink-800 hover:bg-ink-100",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
