import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * Switch (Figma: Featured toggle / "Feature on homepage") — lime track when on.
 * Native checkbox with role="switch", so `register()` and keyboard (Space) work.
 * Pass `label` for a visible label, or `aria-label` when the context labels it (table cells).
 */
export type ToggleProps = Omit<ComponentProps<"input">, "type" | "size"> & {
  label?: string;
  labelClassName?: string;
};

export function Toggle({ label, labelClassName, id, className, ...props }: ToggleProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const control = (
    <span className={cn("relative inline-flex h-6 w-10 shrink-0", !label && className)}>
      <input
        id={inputId}
        type="checkbox"
        role="switch"
        className={cn(
          "peer absolute inset-0 cursor-pointer appearance-none rounded-full border border-ink-600 bg-ink-800 transition-colors duration-200",
          "checked:border-lime-400 checked:bg-lime-400 disabled:cursor-not-allowed disabled:opacity-50",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400",
        )}
        {...props}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute top-1 left-1 size-4 rounded-full bg-ink-400 transition-[translate,background-color] duration-200 ease-out-expo peer-checked:translate-x-4 peer-checked:bg-ink-950"
      />
    </span>
  );
  if (!label) return control;
  return (
    <label htmlFor={inputId} className={cn("flex cursor-pointer items-center justify-between gap-4", className)}>
      <span className={cn("text-label-s text-paper-50", labelClassName)}>{label}</span>
      {control}
    </label>
  );
}
