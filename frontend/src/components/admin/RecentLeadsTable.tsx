import { Badge } from "@/components/ui/Badge";
import { SourceTag } from "@/components/ui/SourceTag";
import { stageBadge } from "@/data/admin";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { formatPrice } from "@/lib/format";
import type { Lead } from "@/store/leads/types";
import { DataTable } from "./DataTable";

/** Figma "Recent leads & briefs": Client · Service · Budget · Source · Status. */
export function RecentLeadsTable({ leads, locale, t }: { leads: Lead[]; locale: Locale; t: Dictionary["admin"] }) {
  const r = t.dashboard.recent;
  return (
    <DataTable
      caption={r.title}
      rows={leads}
      rowKey={(l) => l.id}
      columns={[
        { key: "client", header: r.client, cell: (l) => <span className="text-paper-50">{l.name}</span> },
        { key: "service", header: r.service, cell: (l) => <span className="line-clamp-1">{l.scope}</span> },
        {
          key: "budget",
          header: r.budget,
          cell: (l) => <span className="tabular-nums">{l.budget !== null ? formatPrice(l.budget, locale) : "—"}</span>,
        },
        { key: "source", header: r.source, cell: (l) => <SourceTag source={l.source} label={t.sources[l.source]} /> },
        { key: "status", header: r.status, cell: (l) => <Badge status={stageBadge[l.stage]}>{t.stages[l.stage]}</Badge> },
      ]}
    />
  );
}
