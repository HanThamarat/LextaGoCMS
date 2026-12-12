"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Notice } from "@/components/ui/Notice";
import { FilterChip } from "@/components/ui/FilterChip";
import { IconButton } from "@/components/ui/IconButton";
import { ArrowLeftIcon, ArrowRightIcon, PlusIcon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import { Toggle } from "@/components/ui/Toggle";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { formatDay } from "@/lib/date";
import { interpolate } from "@/lib/format";
import { addDays, addMonths, diffDays, isOverdue, monthGrid, taskSpan, today, weekDays } from "@/lib/workDates";
import { selectCan } from "@/store/auth/authSlice";
import { useAppSelector } from "@/store/hooks";
import { WORK_COLOR_CLASSES, type WorkProjectSummary, type WorkTask } from "@/store/work/types";
import {
  useListWorkPeopleQuery,
  useListWorkProjectsQuery,
  useListWorkTasksQuery,
  useUpdateWorkTaskMutation,
} from "@/store/work/workApi";
import { TaskEditor, type TaskDraft } from "./TaskEditor";

/** Height of one bar lane, and the strip a day cell reserves for its number. */
const LANE_PX = 26;
const HEADER_PX = 34;

interface Bar {
  task: WorkTask;
  startCol: number;
  endCol: number;
  /** The task started before / ends after this week (bar is cut flat on that side). */
  openLeft: boolean;
  openRight: boolean;
  lane: number;
}
const noopSubscribe = () => () => {};

type View = "month" | "week";

/**
 * Calendar of task schedules (start → due; a single date shows on that day). Month / week views, drag a chip to
 * another day to shift its dates, click a chip to open it, "+" on a day adds a task due that day.
 * `projectId` scopes it to one project; without it every project shows (and "Only mine" is offered).
 */
export function WorkCalendar({
  locale,
  t,
  errors,
  retry,
  editorLabels,
  projectId,
}: {
  locale: Locale;
  t: Dictionary["admin"]["work"];
  errors: Dictionary["admin"]["errors"];
  /** "Try again" */
  retry: string;
  /** Rich-text editor labels for the task modal. */
  editorLabels: Dictionary["admin"]["blog"]["editor"];
  projectId?: string;
}) {
  const c = t.calendar;
  const canManage = useAppSelector((s) => selectCan(s, "work", "manage"));
  const [view, setView] = useState<View>("month");
  // "Today" is only known in the browser (prerender must not read the clock) → the grid appears after mount
  const clockToday = useSyncExternalStore(noopSubscribe, today, () => null);
  const [picked, setAnchor] = useState<string | null>(null);
  const anchor = picked ?? clockToday;
  const ready = anchor !== null;
  const [mine, setMine] = useState(false);
  const [draft, setDraft] = useState<TaskDraft | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  /** The bar being dragged and the day under the pointer when it was picked up (a bar spans several days). */
  const [drag, setDrag] = useState<{ id: string; from: string } | null>(null);
  const dragId = drag?.id ?? null;
  const [overDay, setOverDay] = useState<string | null>(null);

  const base = anchor ?? "2000-01-01";
  const days = useMemo(() => (view === "month" ? monthGrid(base).flat() : weekDays(base)), [view, base]);
  const weeks = useMemo(() => (view === "month" ? monthGrid(base) : [weekDays(base)]), [view, base]);
  const from = days[0]!;
  const to = days[days.length - 1]!;

  const { data: tasks = [], error, isLoading, refetch } = useListWorkTasksQuery({ projectId, from, to, mine }, { skip: !ready });
  const { data: projects = [] } = useListWorkProjectsQuery();
  const { data: people = [] } = useListWorkPeopleQuery();
  const [updateTask, updateState] = useUpdateWorkTaskMutation();

  const projectById = useMemo(() => new Map(projects.map((p) => [p.id, p] as const)), [projects]);
  // One bar per task per week row: columns start..end (0–6), stacked into lanes so bars never overlap
  const layouts = useMemo(
    () =>
      weeks.map((week) => {
        const bars: Bar[] = [];
        for (const task of tasks) {
          const span = taskSpan(task);
          if (!span || span[1] < week[0]! || span[0] > week[6]!) continue;
          const startCol = span[0] < week[0]! ? 0 : diffDays(week[0]!, span[0]);
          const endCol = span[1] > week[6]! ? 6 : diffDays(week[0]!, span[1]);
          bars.push({ task, startCol, endCol, openLeft: span[0] < week[0]!, openRight: span[1] > week[6]!, lane: 0 });
        }
        bars.sort((x, y) => x.startCol - y.startCol || y.endCol - x.endCol);
        const laneEnds: number[] = [];
        for (const bar of bars) {
          let lane = laneEnds.findIndex((end) => end < bar.startCol);
          if (lane === -1) lane = laneEnds.length;
          laneEnds[lane] = bar.endCol;
          bar.lane = lane;
        }
        return { week, bars, lanes: laneEnds.length };
      }),
    [weeks, tasks],
  );

  // New tasks default to this project; in the all-projects calendar to the first one that is still open
  const defaultProject: WorkProjectSummary | undefined = projectId
    ? projectById.get(projectId)
    : (projects.find((p) => p.status === "active") ?? projects[0]);

  const step = (dir: -1 | 1) => setAnchor(view === "month" ? addMonths(base, dir) : addDays(base, dir * 7));
  const label = view === "month" ? formatDay(base, locale, { month: "long", year: "numeric" }) : `${formatDay(days[0]!, locale)} – ${formatDay(days[6]!, locale)}`;
  const current = ready ? today() : "";

  const openTask = (task: WorkTask) => {
    setDraft({ task, projectId: task.projectId });
    setEditorOpen(true);
  };
  const addOn = (day: string) => {
    if (!defaultProject) return;
    setDraft({ task: null, projectId: defaultProject.id, dueDate: day });
    setEditorOpen(true);
  };
  /** The day column under the pointer inside a week row. */
  const dayAt = (e: { clientX: number; currentTarget: Element }, week: string[]) => {
    const row = (e.currentTarget as HTMLElement).closest<HTMLElement>("[data-week]") ?? (e.currentTarget as HTMLElement);
    const rect = row.getBoundingClientRect();
    const col = Math.min(6, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * 7)));
    return week[col]!;
  };
  const drop = (day: string) => {
    const task = tasks.find((x) => x.id === dragId);
    const grabbed = drag?.from;
    setDrag(null);
    setOverDay(null);
    if (!task || !grabbed) return;
    const delta = diffDays(grabbed, day);
    if (delta === 0) return;
    void updateTask({
      id: task.id,
      startDate: task.startDate ? addDays(task.startDate, delta) : null,
      dueDate: task.dueDate ? addDays(task.dueDate, delta) : null,
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          <IconButton label={c.prev} variant="outline" onClick={() => step(-1)}>
            <ArrowLeftIcon size={16} />
          </IconButton>
          <IconButton label={c.next} variant="outline" onClick={() => step(1)}>
            <ArrowRightIcon size={16} />
          </IconButton>
        </div>
        <h2 className="min-w-40 text-h4 text-paper-50 capitalize">{label}</h2>
        <FilterChip active={false} onClick={() => setAnchor(current)}>
          {c.today}
        </FilterChip>
        <div role="group" aria-label={c.views.label} className="flex items-center gap-2 sm:ml-auto">
          <FilterChip active={view === "month"} onClick={() => setView("month")}>
            {c.views.month}
          </FilterChip>
          <FilterChip active={view === "week"} onClick={() => setView("week")}>
            {c.views.week}
          </FilterChip>
          {!projectId && <Toggle label={c.mineOnly} checked={mine} onChange={(e) => setMine(e.target.checked)} />}
        </div>
      </div>

      {updateState.error ? <Notice tone="error">{errorMessage(errors, toApiError(updateState.error).code)}</Notice> : null}
      {error ? (
        <Notice tone="error" title={c.loadError}>
          <span className="flex flex-wrap items-center gap-3">
            {errorMessage(errors, toApiError(error).code)}
            <button type="button" onClick={refetch} className="text-label-s text-indigo-300 underline underline-offset-4">
              {retry}
            </button>
          </span>
        </Notice>
      ) : null}
      {canManage && <p className="text-body-s text-ink-400">{c.dragHint}</p>}

      <div data-lenis-prevent className="overflow-x-auto">
        <div className="min-w-[760px] overflow-hidden rounded-lg border border-ink-700">
          <div className="grid grid-cols-7 border-b border-ink-700 bg-ink-900">
            {weeks[0]!.map((day) => (
              <div key={day} className="px-3 py-2.5 text-mono-tag text-ink-400 uppercase">
                {formatDay(day, locale, { weekday: "short" })}
              </div>
            ))}
          </div>
          {isLoading || !ready ? (
            <div className="grid place-items-center py-24">
              <Spinner className="size-6 text-indigo-400" />
            </div>
          ) : (
            layouts.map(({ week, bars, lanes }) => (
              <div
                key={week[0]}
                data-week
                className="relative border-b border-ink-700 last:border-b-0"
                style={{ minHeight: Math.max(view === "month" ? 112 : 288, HEADER_PX + lanes * LANE_PX + 12) }}
                onDragOver={
                  canManage && dragId
                    ? (e) => {
                        e.preventDefault();
                        const day = dayAt(e, week);
                        if (overDay !== day) setOverDay(day);
                      }
                    : undefined
                }
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOverDay(null);
                }}
                onDrop={canManage && dragId ? (e) => (e.preventDefault(), drop(dayAt(e, week))) : undefined}
              >
                {/* Day cells (background) */}
                <div className="absolute inset-0 grid grid-cols-7">
                  {week.map((day) => {
                    const outside = view === "month" && day.slice(0, 7) !== base.slice(0, 7);
                    return (
                      <div
                        key={day}
                        className={cn(
                          "group flex items-start justify-between border-r border-ink-700 p-2 transition-colors last:border-r-0",
                          outside && "bg-ink-900/40",
                          overDay === day && "bg-lime-400/8 outline outline-1 -outline-offset-1 outline-lime-400/60",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-6 place-items-center rounded-full text-label-s tabular-nums",
                            day === current ? "bg-lime-400 text-ink-950" : outside ? "text-ink-500" : "text-ink-200",
                          )}
                        >
                          {Number(day.slice(8))}
                        </span>
                        {canManage && defaultProject && (
                          <button
                            type="button"
                            aria-label={interpolate(c.addOn, { date: formatDay(day, locale) })}
                            title={interpolate(c.addOn, { date: formatDay(day, locale) })}
                            onClick={() => addOn(day)}
                            className="grid size-6 place-items-center rounded-full text-ink-400 opacity-0 transition-opacity hover:bg-ink-800 hover:text-paper-50 focus-visible:opacity-100 group-hover:opacity-100"
                          >
                            <PlusIcon size={14} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Task bars: one per task, from its first to its last day in this week */}
                <div
                  className="pointer-events-none relative grid grid-cols-7 gap-y-0.5 px-1 pb-2"
                  style={{ paddingTop: HEADER_PX, gridAutoRows: LANE_PX - 2 }}
                >
                  {bars.map(({ task, startCol, endCol, openLeft, openRight, lane }) => {
                    const project = projectById.get(task.projectId);
                    const colors = WORK_COLOR_CLASSES[task.color ?? project?.color ?? "indigo"];
                    const key = project ? `${project.key}-${task.number}` : `#${task.number}`;
                    return (
                      <button
                        key={task.id}
                        type="button"
                        draggable={canManage}
                        onClick={() => openTask(task)}
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", task.id);
                          setDrag({ id: task.id, from: dayAt(e, week) });
                        }}
                        onDragEnd={() => (setDrag(null), setOverDay(null))}
                        title={`${key} · ${task.title}`}
                        style={{ gridColumn: `${startCol + 1} / ${endCol + 2}`, gridRow: lane + 1 }}
                        className={cn(
                          "flex min-w-0 items-center gap-1.5 px-2 text-left text-body-s font-medium",
                          "pointer-events-auto",
                          openLeft ? "rounded-l-none" : "rounded-l-[4px]",
                          openRight ? "rounded-r-none" : "rounded-r-[4px]",
                          colors.solid,
                          canManage && "cursor-grab active:cursor-grabbing",
                          dragId === task.id && "opacity-40",
                          task.status === "done" && "line-through decoration-2",
                          isOverdue(task) && "ring-2 ring-coral-500 ring-offset-1 ring-offset-ink-950",
                        )}
                      >
                        <span className="shrink-0 font-mono text-[11px] opacity-80">{key}</span>
                        <span className="truncate">{task.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <TaskEditor
        open={editorOpen}
        draft={draft}
        projects={projects}
        fixedProject={!!projectId}
        people={people}
        canManage={canManage}
        locale={locale}
        t={t}
        errors={errors}
        editorLabels={editorLabels}
        onClose={() => setEditorOpen(false)}
      />
    </div>
  );
}
