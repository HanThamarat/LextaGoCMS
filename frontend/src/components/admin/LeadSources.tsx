import { ProgressBar } from "@/components/ui/ProgressBar";
import { sourceBarTone } from "@/data/admin";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate } from "@/lib/format";
import type { Dashboard } from "@/store/dashboard/types";

/** Figma "Lead sources": name + "5 leads · 42%" + colored bar. Text carries identity, the color only echoes it. */
export function LeadSources({
  sources,
  names,
  countLabel,
}: {
  sources: Dashboard["sources"];
  names: Dictionary["admin"]["sourcesLong"];
  countLabel: string;
}) {
  return (
    <ul className="flex flex-col gap-6">
      {sources.map((s) => (
        <li key={s.source} className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-label-s text-paper-50">{names[s.source]}</span>
            <span className="text-body-s text-ink-400 tabular-nums">
              {interpolate(countLabel, { count: s.count, pct: s.pct })}
            </span>
          </div>
          <ProgressBar value={s.pct} toneClassName={sourceBarTone[s.source]} />
        </li>
      ))}
    </ul>
  );
}
