"use client";

import { useState, type DragEvent } from "react";
import { DropIndicator, KanbanColumn } from "@/components/admin/KanbanColumn";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { TASK_STATUSES, type TaskStatus, type WorkColor, type WorkTask } from "@/store/work/types";
import { TaskCard } from "./TaskCard";

const COLUMN_DOT: Record<TaskStatus, string> = {
  todo: "bg-ink-400",
  in_progress: "bg-indigo-500",
  review: "bg-amber-500",
  done: "bg-mint-500",
};

/** Where the dragged card would land: column + index among that column's other cards. */
type Over = { status: TaskStatus; index: number };

/**
 * Jira-style board: four columns, native HTML5 drag between and within them. Moves are optimistic in the
 * store; the task drawer's Status select is the keyboard / touch alternative.
 */
export function TaskBoard({
  tasks,
  projectKey,
  projectColor,
  people,
  canManage,
  reorderable,
  locale,
  t,
  onOpen,
  onAdd,
  onMove,
}: {
  tasks: WorkTask[];
  projectKey: string;
  projectColor: WorkColor;
  people: Map<string, string>;
  canManage: boolean;
  /** Exact in-column positions only make sense when no filter hides cards. */
  reorderable: boolean;
  locale: Locale;
  t: Dictionary["admin"]["work"];
  onOpen: (task: WorkTask) => void;
  onAdd: (status: TaskStatus) => void;
  onMove: (id: string, status: TaskStatus, index?: number) => void;
}) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<Over | null>(null);
  const dragged = dragId ? tasks.find((x) => x.id === dragId) : undefined;

  const reset = () => {
    setDragId(null);
    setOver(null);
  };

  const dropTarget = (e: DragEvent<HTMLElement>, status: TaskStatus): Over => {
    if (!reorderable) return { status, index: 0 };
    const cards = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-task-id]")].filter((el) => el.dataset.taskId !== dragId);
    const index = cards.filter((el) => {
      const r = el.getBoundingClientRect();
      return e.clientY > r.top + r.height / 2;
    }).length;
    return { status, index };
  };

  return (
    <div data-lenis-prevent className="grid auto-cols-[minmax(220px,1fr)] grid-flow-col gap-5 compact:gap-3 overflow-x-auto pb-2 lg:[grid-auto-columns:minmax(0,1fr)]">
      {TASK_STATUSES.map((status) => {
        const cards = tasks.filter((x) => x.status === status);
        const here = over?.status === status ? over : null;
        const target = dragged && !(dragged.status === status && !reorderable) ? here : null;
        let seen = 0;
        return (
          <KanbanColumn
            key={status}
            stage={status}
            title={t.columns[status]}
            count={cards.length}
            dotClassName={COLUMN_DOT[status]}
            highlighted={!!target}
            emptyLabel={t.board.emptyColumn}
            onDragOver={
              canManage && dragId
                ? (e) => {
                    e.preventDefault();
                    const next = dropTarget(e, status);
                    if (!over || over.status !== next.status || over.index !== next.index) setOver(next);
                  }
                : undefined
            }
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null);
            }}
            onDrop={
              canManage && dragId
                ? (e) => {
                    e.preventDefault();
                    const drop = dropTarget(e, status);
                    const moved = dragged;
                    reset();
                    if (!moved || (moved.status === status && !reorderable)) return;
                    onMove(moved.id, status, reorderable ? drop.index : undefined);
                  }
                : undefined
            }
            footer={
              canManage ? (
                <button
                  type="button"
                  onClick={() => onAdd(status)}
                  className="h-11 rounded-lg border border-dashed border-ink-600 text-label-s text-ink-300 transition-colors hover:border-ink-500 hover:bg-ink-800 hover:text-paper-50 focus-visible:outline-2 focus-visible:outline-indigo-400"
                >
                  + {t.board.addTask}
                </button>
              ) : undefined
            }
          >
            {cards.map((task) => {
              const isDragged = task.id === dragId;
              const indicator = target && !isDragged && target.index === seen;
              if (!isDragged) seen++;
              return (
                <div key={task.id} className="contents">
                  {indicator && <DropIndicator />}
                  <TaskCard
                    task={task}
                    taskKey={`${projectKey}-${task.number}`}
                    assigneeName={task.assigneeId ? (people.get(task.assigneeId) ?? null) : null}
                    projectColor={projectColor}
                    locale={locale}
                    t={t}
                    dragging={isDragged}
                    draggable={canManage}
                    onOpen={() => onOpen(task)}
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", task.id);
                      setDragId(task.id);
                    }}
                    onDragEnd={reset}
                  />
                </div>
              );
            })}
            {target && target.index >= seen && <DropIndicator />}
          </KanbanColumn>
        );
      })}
    </div>
  );
}
