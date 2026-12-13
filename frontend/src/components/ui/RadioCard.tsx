import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Selectable card with a radio dot (Figma invite modal: Admin / Editor / Viewer). Native radio, so
 * `register("role")` works and arrow keys move between cards; the whole card is the click target.
 */
export function RadioCard({
  icon,
  title,
  description,
  className,
  id,
  ...props
}: Omit<ComponentProps<"input">, "type" | "title"> & { icon: ReactNode; title: string; description: string }) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <label
      htmlFor={inputId}
      className={cn(
        "relative flex cursor-pointer items-center gap-4 rounded-lg border border-ink-700 bg-ink-950 px-4 py-4 transition-colors",
        "hover:border-ink-600 has-checked:border-indigo-500 has-checked:bg-indigo-500/12",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-indigo-400",
        "has-disabled:cursor-not-allowed has-disabled:opacity-50",
        className,
      )}
    >
      <input id={inputId} type="radio" className="peer sr-only" {...props} />
      <span aria-hidden className="shrink-0 text-indigo-ink">
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-label-m text-paper-50">{title}</span>
        <span className="text-body-s text-ink-300">{description}</span>
      </span>
      <span
        aria-hidden
        className="grid size-5 shrink-0 place-items-center rounded-full border border-ink-500 transition-colors peer-checked:border-indigo-500 peer-checked:bg-indigo-500 after:size-2 after:scale-0 after:rounded-full after:bg-white after:transition-transform peer-checked:after:scale-100"
      />
    </label>
  );
}
