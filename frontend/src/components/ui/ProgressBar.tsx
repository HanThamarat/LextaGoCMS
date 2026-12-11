import { cn } from "@/lib/cn";

/** Thin rounded bar (Figma: Lead sources). `tone` is a bg-* class set by the caller's typed map. */
export function ProgressBar({
  value,
  toneClassName,
  className,
}: {
  /** 0–100 */
  value: number;
  toneClassName: string;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div aria-hidden className={cn("h-1.5 w-full overflow-hidden rounded-full bg-ink-800", className)}>
      <div
        className={cn("h-full rounded-full transition-[width] duration-[800ms] ease-out-expo", toneClassName)}
        style={{ width: `${pct === 0 ? 0 : Math.max(pct, 2)}%` }}
      />
    </div>
  );
}
