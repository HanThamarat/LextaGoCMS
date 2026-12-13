"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PanelEmpty } from "@/components/admin/Panel";
import { AdminTopbar } from "@/components/layout/AdminTopbar";
import { Button } from "@/components/ui/Button";
import { FilterChip } from "@/components/ui/FilterChip";
import { ArrowLeftIcon } from "@/components/ui/Icon";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { adminPaths } from "@/lib/site";
import { selectCan } from "@/store/auth/authSlice";
import { useAppSelector } from "@/store/hooks";
import { workColor, type TaskStatus, type WorkColor, type WorkTask } from "@/store/work/types";
import {
  useGetWorkProjectQuery,
  useListWorkPeopleQuery,
  useListWorkProjectsQuery,
  useListWorkTasksQuery,
  useMoveWorkTaskMutation,
} from "@/store/work/workApi";
import { ProjectDialog } from "./ProjectDialog";
import { TaskBoard } from "./TaskBoard";
import { TaskEditor, type TaskDraft } from "./TaskEditor";
import { WorkCalendar } from "./WorkCalendar";

/** One project: header (back, key, name, Board | Calendar tabs, settings) + the board or the project's calendar. */
export function WorkProjectView({ locale, t, id, view }: { locale: Locale; t: Dictionary["admin"]; id: string; view: "board" | "calendar" }) {
  const w = t.work;
  const canManage = useAppSelector((s) => selectCan(s, "work", "manage"));
  const { data: project, error, isLoading, refetch } = useGetWorkProjectQuery(id);
  const router = useRouter();
  const [settingsOpen, setSettingsOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="grid place-items-center py-32">
        <Spinner className="size-6 text-indigo-ink" />
      </div>
    );
  }
  if (error || !project) {
    const code = toApiError(error).code;
    return (
      <main className="flex flex-col gap-6 compact:gap-4 p-5 lg:p-8 compact:p-4 compact:lg:p-5">
        <BackLink locale={locale} label={w.board.back} />
        <Notice tone="error" title={w.projects.loadError}>
          <span className="flex flex-wrap items-center gap-3">
            {errorMessage(t.errors, code === "unknown" || code === "invalid_id" ? "work_project_not_found" : code)}
            <button type="button" onClick={refetch} className="text-label-s text-indigo-ink underline underline-offset-4">
              {t.retry}
            </button>
          </span>
        </Notice>
      </main>
    );
  }

  const colors = workColor(project.color);
  const tabs = [
    { key: "board", label: w.board.tabs.board, href: adminPaths.workProject(locale, id) },
    { key: "calendar", label: w.board.tabs.calendar, href: adminPaths.workProjectCalendar(locale, id) },
  ] as const;

  return (
    <>
      <AdminTopbar
        title={
          <span className="flex items-center gap-3">
            <span style={colors.style} className={cn("rounded-full px-2.5 py-1 text-mono-tag", colors.chip)}>{project.key}</span>
            {project.name}
          </span>
        }
        subtitle={w.projects.status[project.status]}
        actions={
          <Button variant="secondary" size="md" arrow={false} onClick={() => setSettingsOpen(true)}>
            {w.board.settings}
          </Button>
        }
      />
      <main className="flex flex-col gap-6 compact:gap-4 p-5 lg:p-8 compact:p-4 compact:lg:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <BackLink locale={locale} label={w.board.back} />
          <nav aria-label={w.board.tabs.label} className="flex gap-6 border-b border-ink-700">
            {tabs.map((tab) => (
              <Link
                key={tab.key}
                href={tab.href}
                aria-current={view === tab.key ? "page" : undefined}
                className={cn(
                  "-mb-px border-b-2 px-1 pb-3 text-label-m transition-colors",
                  view === tab.key ? "border-lime-400 text-paper-50" : "border-transparent text-ink-300 hover:text-paper-50",
                )}
              >
                {tab.label}
              </Link>
            ))}
          </nav>
        </div>

        {view === "board" ? (
          <BoardPane locale={locale} t={t} projectId={id} projectKey={project.key} projectColor={project.color} canManage={canManage} />
        ) : (
          <WorkCalendar locale={locale} t={w} errors={t.errors} retry={t.retry} editorLabels={t.blog.editor} projectId={id} />
        )}
      </main>

      <ProjectDialog open={settingsOpen} project={project} canManage={canManage} locale={locale} t={w} errors={t.errors} onClose={() => setSettingsOpen(false)} onDeleted={() => router.replace(adminPaths.work(locale))} />
    </>
  );
}

function BackLink({ locale, label }: { locale: Locale; label: string }) {
  return (
    <Link href={adminPaths.work(locale)} className="inline-flex items-center gap-2 text-label-s text-ink-300 transition-colors hover:text-paper-50">
      <ArrowLeftIcon size={16} aria-hidden />
      {label}
    </Link>
  );
}

const ALL = "all";
const NONE = "none";

function BoardPane({
  locale,
  t,
  projectId,
  projectKey,
  projectColor,
  canManage,
}: {
  locale: Locale;
  t: Dictionary["admin"];
  projectId: string;
  projectKey: string;
  projectColor: WorkColor;
  canManage: boolean;
}) {
  const w = t.work;
  const [who, setWho] = useState<string>(ALL);
  const [draft, setDraft] = useState<TaskDraft | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const { data: tasks = [], error, isLoading, refetch } = useListWorkTasksQuery({ projectId });
  const { data: people = [] } = useListWorkPeopleQuery();
  const { data: projects = [] } = useListWorkProjectsQuery();
  const [moveTask, moveState] = useMoveWorkTaskMutation();
  const names = useMemo(() => new Map(people.map((p) => [p.id, p.name] as const)), [people]);

  // Only offer people who actually have tasks here (+ "Unassigned" when some are open)
  const assignees = useMemo(() => [...new Set(tasks.map((x) => x.assigneeId).filter((x): x is string => !!x))], [tasks]);
  const hasUnassigned = tasks.some((x) => !x.assigneeId);
  const filtered = who === ALL ? tasks : tasks.filter((x) => (who === NONE ? !x.assigneeId : x.assigneeId === who));
  // Keep the open task fresh while the drawer is open (it can move / refetch)
  const open = (task: WorkTask | null, status?: TaskStatus) => {
    setDraft({ task, projectId, status });
    setEditorOpen(true);
  };
  const liveDraft = draft?.task ? { ...draft, task: tasks.find((x) => x.id === draft.task?.id) ?? draft.task } : draft;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label={w.board.filterLabel} className="flex flex-wrap items-center gap-3">
          <FilterChip active={who === ALL} onClick={() => setWho(ALL)}>
            {w.board.allPeople}
          </FilterChip>
          {assignees.map((personId) => (
            <FilterChip key={personId} active={who === personId} onClick={() => setWho(personId)}>
              {names.get(personId) ?? "—"}
            </FilterChip>
          ))}
          {hasUnassigned && (
            <FilterChip active={who === NONE} onClick={() => setWho(NONE)}>
              {w.board.unassigned}
            </FilterChip>
          )}
        </div>
        {canManage && (
          <Button size="md" onClick={() => open(null, "todo")}>
            {w.board.addTask}
          </Button>
        )}
      </div>

      {moveState.error ? <Notice tone="error">{errorMessage(t.errors, toApiError(moveState.error).code)}</Notice> : null}

      {isLoading ? (
        <div className="grid place-items-center py-20">
          <Spinner className="size-6 text-indigo-ink" />
        </div>
      ) : error ? (
        <Notice tone="error" title={w.board.loadError}>
          <span className="flex flex-wrap items-center gap-3">
            {errorMessage(t.errors, toApiError(error).code)}
            <button type="button" onClick={refetch} className="text-label-s text-indigo-ink underline underline-offset-4">
              {t.retry}
            </button>
          </span>
        </Notice>
      ) : tasks.length === 0 ? (
        <PanelEmpty
          action={
            canManage ? (
              <Button size="md" onClick={() => open(null, "todo")}>
                {w.board.addTask}
              </Button>
            ) : undefined
          }
        >
          {w.board.empty}
        </PanelEmpty>
      ) : (
        <TaskBoard
          tasks={filtered}
          projectKey={projectKey}
          projectColor={projectColor}
          people={names}
          canManage={canManage}
          reorderable={who === ALL}
          locale={locale}
          t={w}
          onOpen={(task) => open(task)}
          onAdd={(status) => open(null, status)}
          onMove={(id, status, index) => void moveTask({ id, status, index })}
        />
      )}

      <TaskEditor
        open={editorOpen}
        draft={liveDraft}
        projects={projects}
        fixedProject
        people={people}
        canManage={canManage}
        locale={locale}
        t={w}
        errors={t.errors}
        editorLabels={t.blog.editor}
        onClose={() => setEditorOpen(false)}
      />
    </>
  );
}
