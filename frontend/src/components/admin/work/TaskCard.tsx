"use client";

import type { DragEvent, KeyboardEvent } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { CalendarIcon } from "@/components/ui/Icon";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { cn } from "@/lib/cn";
import { formatDay } from "@/lib/date";
import { isOverdue } from "@/lib/workDates";
import { workColor, type TaskPriority, type WorkColor, type WorkTask } from "@/store/work/types";

export const PRIORITY_DOT: Record<TaskPriority, string> = {
  low: "bg-ink-400",
  medium: "bg-indigo-400",
  high: "bg-amber-500",
  urgent: "bg-coral-500",
};

/** Kanban card for a work task: key + priority, title, labels, due date + assignee. The whole card opens the editor. */
export function TaskCard({
  task,
  taskKey,
  assigneeName,
  projectColor,
  locale,
  t,
  dragging = false,
  draggable = false,
  onOpen,
  onDragStart,
  onDragEnd,
}: {
  task: WorkTask;
  /** "LXT-12" */
  taskKey: string;
  assigneeName: string | null;
  /** The project's colour — the stripe colour unless the task has its own. */
  projectColor: WorkColor;
  locale: Locale;
  t: Dictionary["admin"]["work"];
  dragging?: boolean;
  draggable?: boolean;
  onOpen: () => void;
  onDragStart?: (e: DragEvent<HTMLElement>) => void;
  onDragEnd?: () => void;
}) {
  const onKey = (e: KeyboardEvent) => {
    if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onOpen();
    }
  };
  const overdue = isOverdue(task);
  return (
    <article
      data-task-id={task.id}
      tabIndex={0}
      aria-label={t.board.openTask.replace("{key}", taskKey).replace("{title}", task.title)}
      draggable={draggable}
      onClick={onOpen}
      onKeyDown={onKey}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      style={workColor(task.color ?? projectColor).style}
      className={cn(
        "flex flex-col gap-3 compact:gap-2 rounded-lg border border-l-4 border-ink-700 bg-ink-900 p-4 compact:p-3 text-left transition-[border-color,opacity] outline-none",
        "hover:border-ink-600 focus-visible:border-indigo-500",
        workColor(task.color ?? projectColor).line,
        draggable && "cursor-grab active:cursor-grabbing",
        dragging && "opacity-40",
      )}
    >
      <div className="flex items-center justify-between gap-3 text-mono-tag text-ink-400">
        <span>{taskKey}</span>
        <span className="inline-flex items-center gap-1.5 text-body-s text-ink-300">
          <span aria-hidden className={cn("size-2 rounded-full", PRIORITY_DOT[task.priority])} />
          {t.priorities[task.priority]}
        </span>
      </div>
      <h3 className="line-clamp-2 text-label-m text-paper-50">{task.title}</h3>
      {task.labels.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {task.labels.slice(0, 3).map((label) => (
            <li key={label} className="rounded-full bg-ink-800 px-2.5 py-0.5 text-body-s text-ink-200">
              {label}
            </li>
          ))}
          {task.labels.length > 3 && <li className="px-1 py-0.5 text-body-s text-ink-400">+{task.labels.length - 3}</li>}
        </ul>
      )}
      <div className="flex items-center justify-between gap-3 border-t border-ink-700 pt-3 text-body-s">
        {task.dueDate ? (
          <span className={cn("inline-flex items-center gap-1.5 tabular-nums", overdue ? "text-coral-500" : "text-ink-300")}>
            <CalendarIcon size={14} aria-hidden />
            {formatDay(task.dueDate, locale)}
          </span>
        ) : (
          <span />
        )}
        {assigneeName ? (
          <span title={assigneeName}>
            <Avatar name={assigneeName} size={24} />
          </span>
        ) : null}
      </div>
    </article>
  );
}
