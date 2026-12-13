"use client";

import { useState } from "react";
import { StatCard } from "@/components/cards/StatCard";
import { AdminTopbar } from "@/components/layout/AdminTopbar";
import { Button } from "@/components/ui/Button";
import { InlineSelect } from "@/components/ui/InlineSelect";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { toApiError, errorMessage } from "@/lib/api/errors";
import { formatDay, formatNumber } from "@/lib/date";
import { interpolate } from "@/lib/format";
import { adminPaths, FASTWORK_URL } from "@/lib/site";
import { selectCan } from "@/store/auth/authSlice";
import { useDashboardQuery } from "@/store/dashboard/dashboardApi";
import { DASHBOARD_RANGES, type DashboardRange } from "@/store/dashboard/types";
import { useAppSelector } from "@/store/hooks";
import { Greeting } from "./Greeting";
import { LeadSources } from "./LeadSources";
import { LineChart } from "./LineChart";
import { Panel, PanelEmpty } from "./Panel";
import { RecentLeadsTable } from "./RecentLeadsTable";

/** Figma: Admin · Dashboard (5:1370). Visitors + Fastwork aren't tracked yet → "Soon" cards. */
export function DashboardView({ locale, t }: { locale: Locale; t: Dictionary["admin"] }) {
  const d = t.dashboard;
  const canCreateProject = useAppSelector((s) => selectCan(s, "projects", "manage"));
  const [days, setDays] = useState<DashboardRange>(30);
  const { data, error, isFetching, refetch } = useDashboardQuery(days);

  const leads = data?.leads;
  const delta = leads?.deltaPct;

  return (
    <>
      <AdminTopbar
        title={<Greeting part="title" locale={locale} t={d.greeting} />}
        subtitle={<Greeting part="date" locale={locale} t={d.greeting} />}
        actions={
          canCreateProject && (
            <Button href={`${adminPaths.projects(locale)}?new=1`} size="md">
              {d.newProject}
            </Button>
          )
        }
      />
      <main className="flex flex-col gap-6 p-5 lg:p-8">
        {/* Filters scope everything below */}
        <div className="flex items-center justify-between gap-4">
          <InlineSelect
            label={d.rangeLabel}
            value={String(days)}
            onValueChange={(v) => setDays(Number(v) as DashboardRange)}
            options={DASHBOARD_RANGES.map((r) => ({ value: String(r), label: d.ranges[r] }))}
          />
        </div>

        {error && !data ? (
          <Notice tone="error" title={d.loadError}>
            <span className="flex flex-wrap items-center gap-3">
              {errorMessage(t.errors, toApiError(error).code)}
              <button type="button" onClick={refetch} className="text-label-s text-indigo-ink underline underline-offset-4">
                {t.retry}
              </button>
            </span>
          </Notice>
        ) : null}

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label={d.stats.newLeads}
            value={leads ? formatNumber(leads.total, locale) : "—"}
            chip={leads ? (delta === null || delta === undefined ? d.stats.newBadge : `${delta > 0 ? "+" : ""}${delta}%`) : undefined}
            chipToneName={delta === null || delta === undefined ? "neutral" : delta >= 0 ? "positive" : "negative"}
            caption={leads ? interpolate(d.stats.vsPrevious, { count: leads.previous, days }) : " "}
          />
          <StatCard label={d.stats.visitors} value="—" muted chip={d.stats.soon} caption={d.stats.notConnected} />
          <StatCard label={d.stats.fastworkOrders} value="—" muted chip={d.stats.soon} caption={d.stats.notConnected} />
          <StatCard label={d.stats.earned} value="—" muted chip={d.stats.soon} caption={d.stats.notConnected} />
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <Panel title={d.chart.title}>
            <LineChart
              title={`${d.chart.title} — ${d.ranges[days]}`}
              valueLabel={d.chart.leads}
              labelHeader={d.chart.day}
              emptyText={d.chart.empty}
              dimmed={isFetching}
              points={(data?.series ?? []).map((p) => ({ key: p.day, label: formatDay(p.day, locale), value: p.leads }))}
            />
          </Panel>
          <Panel title={d.sources.title}>
            {data && <LeadSources sources={data.sources} names={t.sourcesLong} countLabel={d.sources.count} />}
          </Panel>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          {data?.recentLeads !== null && (
            <Panel title={d.recent.title}>
              {data && data.recentLeads && data.recentLeads.length > 0 ? (
                <RecentLeadsTable leads={data.recentLeads} locale={locale} t={t} />
              ) : (
                data && <PanelEmpty>{d.recent.empty}</PanelEmpty>
              )}
            </Panel>
          )}
          <Panel
            title={d.fastwork.title}
            action={
              <TextLink href={FASTWORK_URL} target="_blank" rel="noopener noreferrer" arrow>
                {d.fastwork.open}
              </TextLink>
            }
            className={data?.recentLeads === null ? "xl:col-span-2" : undefined}
          >
            <PanelEmpty>{d.fastwork.body}</PanelEmpty>
          </Panel>
        </div>
      </main>
    </>
  );
}
