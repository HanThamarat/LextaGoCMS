"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PanelEmpty } from "@/components/admin/Panel";
import { AdminTopbar } from "@/components/layout/AdminTopbar";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { CalendarIcon } from "@/components/ui/Icon";
import { FilterChip } from "@/components/ui/FilterChip";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { formatDay } from "@/lib/date";
import { interpolate } from "@/lib/format";
import { adminPaths } from "@/lib/site";
import { selectCan } from "@/store/auth/authSlice";
import { useAppSelector } from "@/store/hooks";
import { workColor, WORK_PROJECT_STATUSES, type WorkProjectStatus, type WorkProjectSummary } from "@/store/work/types";
import { useListWorkPeopleQuery, useListWorkProjectsQuery } from "@/store/work/workApi";
import { ProjectDialog } from "./ProjectDialog";

/** Project workspace home: every delivery project as a card (progress, lead, due date) + "New project". */
export function WorkProjectsView({ locale, t }: { locale: Locale; t: Dictionary["admin"] }) {
  const w = t.work;
  const canManage = useAppSelector((s) => selectCan(s, "work", "manage"));
  const [status, setStatus] = useState<WorkProjectStatus | "all">("all");
  const [creating, setCreating] = useState(false);
  const { data: projects = [], error, isLoading, refetch } = useListWorkProjectsQuery();
  const { data: people = [] } = useListWorkPeopleQuery();
  const names = useMemo(() => new Map(people.map((p) => [p.id, p.name] as const)), [people]);
  const visible = status === "all" ? projects : projects.filter((p) => p.status === status);

  return (
    <>
      <AdminTopbar
        title={w.projects.title}
        subtitle={w.projects.subtitle}
        actions={
          canManage && (
            <Button size="md" onClick={() => setCreating(true)}>
              {w.projects.new}
            </Button>
          )
        }
      />
      <main className="flex flex-col gap-6 compact:gap-4 p-5 lg:p-8 compact:p-4 compact:lg:p-5">
        <div role="group" aria-label={w.projects.filterLabel} className="flex flex-wrap items-center gap-3">
          <FilterChip active={status === "all"} onClick={() => setStatus("all")}>
            {w.projects.all}
          </FilterChip>
          {WORK_PROJECT_STATUSES.map((value) => (
            <FilterChip key={value} active={status === value} onClick={() => setStatus(value)}>
              {w.projects.status[value]}
            </FilterChip>
          ))}
        </div>

        {isLoading ? (
          <div className="grid place-items-center py-20">
            <Spinner className="size-6 text-indigo-ink" />
          </div>
        ) : error ? (
          <Notice tone="error" title={w.projects.loadError}>
            <span className="flex flex-wrap items-center gap-3">
              {errorMessage(t.errors, toApiError(error).code)}
              <button type="button" onClick={refetch} className="text-label-s text-indigo-ink underline underline-offset-4">
                {t.retry}
              </button>
            </span>
          </Notice>
        ) : projects.length === 0 ? (
          <PanelEmpty
            action={
              canManage ? (
                <Button size="md" onClick={() => setCreating(true)}>
                  {w.projects.new}
                </Button>
              ) : undefined
            }
          >
            {w.projects.empty}
          </PanelEmpty>
        ) : (
          <ul className="grid gap-5 compact:gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} lead={project.leadId ? names.get(project.leadId) : undefined} locale={locale} t={w} />
              </li>
            ))}
          </ul>
        )}
      </main>

      <ProjectDialog open={creating} project={null} canManage={canManage} locale={locale} t={w} errors={t.errors} onClose={() => setCreating(false)} />
    </>
  );
}

function ProjectCard({ project, lead, locale, t }: { project: WorkProjectSummary; lead?: string; locale: Locale; t: Dictionary["admin"]["work"] }) {
  const colors = workColor(project.color);
  const pct = project.taskCount ? Math.round((project.doneCount / project.taskCount) * 100) : 0;
  return (
    <Link
      href={adminPaths.workProject(locale, project.id)}
      aria-label={interpolate(t.projects.open, { name: project.name })}
      className="flex h-full flex-col gap-4 compact:gap-3 rounded-lg border border-ink-700 bg-ink-900 p-5 compact:p-4 transition-colors outline-none hover:border-ink-600 focus-visible:border-indigo-500"
    >
      <div className="flex items-center justify-between gap-3">
        <span style={colors.style} className={cn("rounded-full px-2.5 py-1 text-mono-tag", colors.chip)}>{project.key}</span>
        <span className="text-body-s text-ink-300">{t.projects.status[project.status]}</span>
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="line-clamp-1 text-h4 text-paper-50">{project.name}</h3>
        <p className="line-clamp-2 min-h-10 compact:min-h-8 text-body-s text-ink-300">{project.description}</p>
      </div>
      <div className="flex flex-col gap-2">
        <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-ink-700">
          <div className={cn("h-full rounded-full", colors.dot)} style={{ ...colors.style, width: `${pct}%` }} />
        </div>
        <p className="text-body-s text-ink-300 tabular-nums">
          {project.taskCount ? interpolate(t.projects.taskProgress, { done: project.doneCount, count: project.taskCount }) : t.projects.noTasks}
        </p>
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink-700 pt-4 text-body-s">
        {project.dueDate ? (
          <span className="inline-flex items-center gap-1.5 text-ink-300 tabular-nums">
            <CalendarIcon size={14} aria-hidden />
            {interpolate(t.projects.due, { date: formatDay(project.dueDate, locale) })}
          </span>
        ) : (
          <span />
        )}
        {lead && (
          <span title={lead}>
            <Avatar name={lead} size={26} />
          </span>
        )}
      </div>
    </Link>
  );
}
