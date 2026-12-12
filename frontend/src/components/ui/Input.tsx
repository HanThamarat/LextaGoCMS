import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Figma: Input (4:559) — State: Default | Focus (focus is CSS). `ref` is forwarded (React 19), so react-hook-form `register()` works. */
export type InputProps = ComponentProps<"input"> & {
  label: string;
  error?: string;
  hint?: string;
  /** Inline control on the right of the field, e.g. the password "Show" toggle. */
  endAdornment?: ReactNode;
};

export function Input({ label, error, hint, endAdornment, id, className, ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={inputId} className="text-label-s text-ink-300">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-14 compact:h-9 w-full rounded-md border border-ink-700 bg-ink-900 px-4 compact:px-3 text-body-m text-paper-50 placeholder:text-ink-400",
            "transition-[border-color,box-shadow] duration-200 outline-none",
            "focus:border-indigo-500 focus:shadow-[0_0_0_4px_rgb(91_75_255/0.35)]",
            error && "border-coral-500",
            endAdornment && "pr-20",
          )}
          {...props}
        />
        {endAdornment && <div className="absolute inset-y-0 right-2 flex items-center">{endAdornment}</div>}
      </div>
      {error ? (
        <p id={`${inputId}-error`} className="text-label-s text-coral-500">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-label-s text-ink-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
