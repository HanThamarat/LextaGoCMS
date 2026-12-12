"use client";

import { cn } from "@/lib/cn";
import { ChevronDownIcon } from "./Icon";
import { SelectMenu, type SelectOption } from "./SelectMenu";

/** Compact pill select ("Last 30 days ⌄") for filters. Custom dropdown (see `SelectMenu`); controlled with `value` + `onValueChange`. */
export function InlineSelect<V extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
  id,
  disabled,
}: {
  /** Accessible name (not shown). */
  label: string;
  options: SelectOption<V>[];
  value: V;
  onValueChange: (value: V) => void;
  className?: string;
  id?: string;
  disabled?: boolean;
}) {
  return (
    <SelectMenu
      id={id}
      value={value}
      onValueChange={onValueChange}
      options={options}
      disabled={disabled}
      aria-label={label}
      className={cn("inline-flex", className)}
      menuAlign="end"
      triggerClassName="inline-flex h-10 items-center gap-2.5 rounded-full border border-ink-700 bg-ink-900 pr-3.5 pl-4 text-label-s text-indigo-300 transition-colors hover:border-ink-600 aria-expanded:border-indigo-500"
    >
      {(selected, open) => (
        <>
          <span className="whitespace-nowrap">{selected?.label}</span>
          <ChevronDownIcon size={14} className={cn("shrink-0 transition-transform duration-200", open && "rotate-180")} />
        </>
      )}
    </SelectMenu>
  );
}
