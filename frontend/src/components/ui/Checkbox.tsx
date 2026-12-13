import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon } from "./Icon";

/** 20px rounded box — lime + check when checked (Figma: "Keep me signed in"). Native input, so `register()` works. */
export type CheckboxProps = Omit<ComponentProps<"input">, "type"> & { label: ReactNode };

export function Checkbox({ label, id, className, ...props }: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <label htmlFor={inputId} className={cn("inline-flex cursor-pointer items-center gap-2.5 select-none", className)}>
      <span className="relative grid size-5 shrink-0 place-items-center">
        <input
          id={inputId}
          type="checkbox"
          className={cn(
            "peer size-5 cursor-pointer appearance-none rounded-[6px] border border-ink-600 bg-ink-900 transition-colors",
            "checked:border-lime-400 checked:bg-lime-400",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500",
          )}
          {...props}
        />
        <CheckIcon
          size={14}
          strokeWidth={3}
          className="pointer-events-none absolute text-on-lime opacity-0 transition-opacity peer-checked:opacity-100"
        />
      </span>
      <span className="text-body-s text-ink-300">{label}</span>
    </label>
  );
}
