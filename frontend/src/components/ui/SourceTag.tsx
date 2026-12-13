import { cn } from "@/lib/cn";

/** Lead source pill (WEBSITE / FASTWORK / INSTAGRAM / REFERRAL) — mono, outlined; Fastwork in lime. */
export type LeadSourceKind = "website" | "fastwork" | "instagram" | "referral";

export function SourceTag({ source, label, className }: { source: LeadSourceKind; label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full border px-2.5 text-mono-tag whitespace-nowrap",
        source === "fastwork" ? "border-lime-400/70 text-lime-ink" : "border-ink-600 text-ink-200",
        className,
      )}
    >
      {label}
    </span>
  );
}
