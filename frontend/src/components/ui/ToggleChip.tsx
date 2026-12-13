import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon, PlusIcon } from "./Icon";

/** Pill you switch on/off ("✓ Projects" lime when on, "+ Testimonials" outlined when off). `aria-pressed` carries the state. */
export function ToggleChip({
  pressed,
  children,
  className,
  type = "button",
  ...props
}: Omit<ComponentProps<"button">, "aria-pressed"> & { pressed: boolean }) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-label-s transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400",
        pressed
          ? "border-lime-400 bg-lime-400 text-on-lime"
          : "border-ink-600 text-paper-50 hover:bg-ink-800",
        className,
      )}
      {...props}
    >
      {pressed ? <CheckIcon size={14} /> : <PlusIcon size={14} />}
      {children}
    </button>
  );
}
