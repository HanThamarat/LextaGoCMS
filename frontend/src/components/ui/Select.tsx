"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import { ChevronDownIcon } from "./Icon";
import { SelectMenu, type SelectOption } from "./SelectMenu";

/**
 * Labelled field select — same look as `Input`. A custom dropdown (see `SelectMenu`), so it is controlled:
 * `value` + `onValueChange`. With react-hook-form use `Controller` and pass `field.value` / `field.onChange`.
 */
export type SelectProps<V extends string = string> = {
  label: string;
  options: SelectOption<V>[];
  value: V;
  onValueChange: (value: V) => void;
  error?: string;
  hint?: string;
  id?: string;
  disabled?: boolean;
  onBlur?: () => void;
  className?: string;
};

export function Select<V extends string>({ label, options, value, onValueChange, error, hint, id, disabled, onBlur, className }: SelectProps<V>) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const labelId = `${fieldId}-label`;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label id={labelId} htmlFor={fieldId} className="text-label-s text-ink-300">
        {label}
      </label>
      <SelectMenu
        id={fieldId}
        value={value}
        onValueChange={onValueChange}
        options={options}
        disabled={disabled}
        onBlur={onBlur}
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        aria-invalid={Boolean(error)}
        triggerClassName={cn(
          "flex h-14 compact:h-9 w-full items-center justify-between gap-3 rounded-md border border-ink-700 bg-ink-900 pr-4 pl-4 compact:pr-3 compact:pl-3 text-body-m text-paper-50",
          "transition-[border-color,box-shadow] duration-200",
          "focus-visible:border-indigo-500 focus-visible:shadow-[0_0_0_4px_rgb(91_75_255/0.35)] focus-visible:outline-0",
          "aria-expanded:border-indigo-500",
          error && "border-coral-500",
        )}
      >
        {(selected, open) => (
          <>
            <span className="truncate">{selected?.label}</span>
            <ChevronDownIcon size={16} className={cn("shrink-0 text-ink-300 transition-transform duration-200", open && "rotate-180")} />
          </>
        )}
      </SelectMenu>
      {error ? (
        <p id={`${fieldId}-error`} className="text-label-s text-coral-500">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fieldId}-hint`} className="text-label-s text-ink-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
