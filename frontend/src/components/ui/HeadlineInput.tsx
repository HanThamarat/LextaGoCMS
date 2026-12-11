import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * The big borderless title field of the blog editor (Figma: "How we built Lae Lay Grill’s booking system in 6 weeks").
 * A one-line-minimum textarea that grows with its content; Enter never inserts a line break. `label` is the accessible name.
 */
export function HeadlineInput({
  label,
  error,
  className,
  onKeyDown,
  ...props
}: Omit<ComponentProps<"textarea">, "rows"> & { label: string; error?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <textarea
        rows={1}
        aria-label={label}
        aria-invalid={error ? true : undefined}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.key === "Enter" && !e.defaultPrevented) e.preventDefault();
        }}
        className={cn(
          "field-sizing-content w-full resize-none bg-transparent text-h2 text-paper-50 placeholder:text-ink-500 outline-none",
          error && "placeholder:text-coral-500/60",
          className,
        )}
        {...props}
      />
      {error && <p className="text-label-s text-coral-500">{error}</p>}
    </div>
  );
}
