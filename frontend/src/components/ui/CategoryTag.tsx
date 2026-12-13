import { cn } from "@/lib/cn";

/** Mono outlined pill for a post category (Figma list: CASE STUDY · GUIDE · FASTWORK…). `highlight` = lime (Fastwork). */
export function CategoryTag({ label, highlight = false, className }: { label: string; highlight?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full border px-2.5 text-mono-tag whitespace-nowrap uppercase",
        highlight ? "border-lime-400/70 text-lime-ink" : "border-ink-600 text-ink-200",
        className,
      )}
    >
      {label}
    </span>
  );
}
