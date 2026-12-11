import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { ChevronDownIcon } from "./Icon";

/** Compact text-style select ("Last 30 days ⌄"). Native <select> for keyboard + screen readers. */
export function InlineSelect({
  label,
  options,
  className,
  id,
  ...props
}: Omit<ComponentProps<"select">, "children"> & {
  /** Accessible name (visually hidden). */
  label: string;
  options: Array<{ value: string | number; label: string }>;
}) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <span className={cn("relative inline-flex items-center", className)}>
      <label htmlFor={selectId} className="sr-only">
        {label}
      </label>
      <select
        id={selectId}
        className="h-10 cursor-pointer appearance-none rounded-full border border-ink-700 bg-ink-900 pr-9 pl-4 text-label-s text-indigo-300 transition-colors outline-none hover:border-ink-600 focus-visible:border-indigo-500"
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon size={14} className="pointer-events-none absolute right-3.5 text-indigo-300" />
    </span>
  );
}
