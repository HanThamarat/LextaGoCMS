"use client";

import { useState } from "react";
import { AdminTopbar } from "@/components/layout/AdminTopbar";
import { Button } from "@/components/ui/Button";
import { FilterChip } from "@/components/ui/FilterChip";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import { Toggle } from "@/components/ui/Toggle";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { formatPrice, interpolate } from "@/lib/format";
import { selectCan } from "@/store/auth/authSlice";
import { useAppSelector } from "@/store/hooks";
import { useListLeadsQuery, useMoveLeadMutation } from "@/store/leads/leadsApi";
import { BOARD_STAGES, LEAD_SOURCES, type Lead, type LeadSource, type LeadStage } from "@/store/leads/types";
import { LeadEditor } from "./LeadEditor";
import { LeadsBoard } from "./LeadsBoard";
import { PanelEmpty } from "./Panel";

/** null = drawer closed · { lead: null } = create in `stage` · { lead } = edit. */
type Editing = null | { lead: Lead | null; stage: LeadStage };

/** Figma: Admin · Leads Pipeline (6:1732) — source chips, pipeline value + win rate, Kanban. */
export function LeadsView({ locale, t }: { locale: Locale; t: Dictionary["admin"] }) {
  const l = t.leads;
  const canManage = useAppSelector((s) => selectCan(s, "leads", "manage"));
  const [source, setSource] = useState<LeadSource | "all">("all");
  const [showLost, setShowLost] = useState(false);
  const [picked, setPicked] = useState<Editing>(null);
  const { data, error, isLoading, refetch } = useListLeadsQuery(source === "all" ? undefined : { source });
  const [moveLead, moveState] = useMoveLeadMutation();

  const leads = data?.leads ?? [];
  const summary = data?.summary;
  const lostCount = leads.filter((x) => x.stage === "lost").length;
  const stages: readonly LeadStage[] = showLost ? [...BOARD_STAGES, "lost"] : BOARD_STAGES;
  // Keep the open lead fresh (it may move / refetch while the drawer is open)
  const editing = picked && picked.lead ? { ...picked, lead: leads.find((x) => x.id === picked.lead?.id) ?? picked.lead } : picked;

  return (
    <>
      <AdminTopbar
        title={l.title}
        subtitle={l.subtitle}
        actions={
          canManage && (
            <Button size="md" onClick={() => setPicked({ lead: null, stage: "new" })}>
              {l.add}
            </Button>
          )
        }
      />
      <main className="flex flex-col gap-6 p-5 lg:p-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-4">
          <div role="group" aria-label={l.filterLabel} className="flex flex-wrap items-center gap-3">
            <FilterChip active={source === "all"} onClick={() => setSource("all")}>
              {l.allSources}
            </FilterChip>
            {LEAD_SOURCES.map((value) => (
              <FilterChip key={value} active={source === value} onClick={() => setSource(value)}>
                {t.sources[value]}
              </FilterChip>
            ))}
          </div>
          {summary && (
            <p className="text-body-s text-ink-300 lg:ml-6">
              {l.pipelineValue} <span className="font-medium text-paper-50 tabular-nums">{formatPrice(summary.pipelineValue, locale)}</span>
              <span aria-hidden> · </span>
              {l.winRate}{" "}
              <span className="font-medium text-paper-50 tabular-nums">{summary.winRate === null ? "—" : `${summary.winRate}%`}</span>
            </p>
          )}
          <div className="ml-auto">
            <Toggle
              label={interpolate(l.showLost, { count: lostCount })}
              checked={showLost}
              onChange={(e) => setShowLost(e.target.checked)}
            />
          </div>
        </div>

        {moveState.error ? <Notice tone="error">{errorMessage(t.errors, toApiError(moveState.error).code)}</Notice> : null}

        {isLoading ? (
          <div className="grid place-items-center py-20">
            <Spinner className="size-6 text-indigo-ink" />
          </div>
        ) : error ? (
          <Notice tone="error" title={l.loadError}>
            <span className="flex flex-wrap items-center gap-3">
              {errorMessage(t.errors, toApiError(error).code)}
              <button type="button" onClick={refetch} className="text-label-s text-indigo-ink underline underline-offset-4">
                {t.retry}
              </button>
            </span>
          </Notice>
        ) : leads.length === 0 && source === "all" ? (
          <PanelEmpty
            action={
              canManage ? (
                <Button size="md" onClick={() => setPicked({ lead: null, stage: "new" })}>
                  {l.add}
                </Button>
              ) : undefined
            }
          >
            {l.empty}
          </PanelEmpty>
        ) : (
          <LeadsBoard
            leads={leads}
            stages={stages}
            canManage={canManage}
            reorderable={source === "all"}
            locale={locale}
            t={t}
            onOpen={(lead) => setPicked({ lead, stage: lead.stage })}
            onAdd={(stage) => setPicked({ lead: null, stage })}
            onMove={(id, stage, index) => void moveLead({ id, stage, index })}
          />
        )}
      </main>

      <LeadEditor
        open={editing !== null}
        lead={editing?.lead ?? null}
        initialStage={editing?.stage ?? "new"}
        canManage={canManage}
        t={t}
        onClose={() => setPicked(null)}
      />
    </>
  );
}
