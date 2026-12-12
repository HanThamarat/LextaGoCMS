import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Multi-line twin of `Input` (same label / error / hint / focus ring). `ref` is forwarded (React 19). */
export type TextareaProps = ComponentProps<"textarea"> & { label: string; error?: string; hint?: string };

export function Textarea({ label, error, hint, id, className, rows = 4, ...props }: TextareaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={fieldId} className="text-label-s text-ink-300">
        {label}
      </label>
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "w-full resize-y rounded-md border border-ink-700 bg-ink-900 px-4 py-3.5 compact:px-3 compact:py-2 text-body-m text-paper-50 placeholder:text-ink-400",
          "transition-[border-color,box-shadow] duration-200 outline-none",
          "focus:border-indigo-500 focus:shadow-[0_0_0_4px_rgb(91_75_255/0.35)]",
          error && "border-coral-500",
        )}
        {...props}
      />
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
