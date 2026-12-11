import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Figma: Admin/Stat Card (5:1277) — label + chip, big value (Sora 56), caption. `muted` = not connected. */
export type StatChipTone = "positive" | "negative" | "neutral" | "lime";

const chipTone: Record<StatChipTone, string> = {
  positive: "bg-mint-500/16 text-mint-500",
  negative: "bg-coral-500/16 text-coral-500",
  neutral: "bg-ink-800 text-ink-300",
  lime: "bg-lime-400/16 text-lime-400",
};

export function StatCard({
  label,
  value,
  caption,
  chip,
  chipToneName = "neutral",
  muted = false,
  className,
}: {
  label: string;
  value: ReactNode;
  caption: ReactNode;
  chip?: ReactNode;
  chipToneName?: StatChipTone;
  muted?: boolean;
  className?: string;
}) {
  return (
    <article className={cn("flex min-h-[180px] flex-col justify-between gap-4 rounded-lg border border-ink-700 bg-ink-900 p-6", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-label-s text-ink-200">{label}</p>
        {chip && (
          <span className={cn("rounded-full px-2.5 py-0.5 text-label-s whitespace-nowrap", chipTone[chipToneName])}>{chip}</span>
        )}
      </div>
      <p
        className={cn(
          "text-h1 tabular-nums",
          muted ? "text-ink-600" : "text-paper-50",
        )}
      >
        {value}
      </p>
      <p className="text-body-s text-ink-400">{caption}</p>
    </article>
  );
}
