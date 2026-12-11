import { cn } from "@/lib/cn";

/** Big number + caption tile (Figma "Stat (count-up)" in the Fastwork panel). */
export function StatTile({ value, label, className }: { value: string; label: string; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-lg bg-ink-800 px-6 py-6", className)}>
      <p className="font-display text-[40px] leading-none font-semibold tracking-[-0.04em] text-paper-50">{value}</p>
      <p className="text-body-s text-ink-400">{label}</p>
    </div>
  );
}
