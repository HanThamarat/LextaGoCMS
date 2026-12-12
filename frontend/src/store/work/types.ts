import type { JSONContent } from "@tiptap/core";

/** Mirrors backend domain/work/Work.ts. Dates are calendar days ("2026-12-31"), not timestamps. */
export const TASK_STATUSES = ["todo", "in_progress", "review", "done"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const WORK_PROJECT_STATUSES = ["active", "on_hold", "completed", "archived"] as const;
export type WorkProjectStatus = (typeof WORK_PROJECT_STATUSES)[number];

export const WORK_COLORS = ["indigo", "lime", "mint", "amber", "coral"] as const;
export type WorkColor = (typeof WORK_COLORS)[number];

/** Backend WORK_LIMITS. */
export const WORK_LIMITS = { name: 80, key: 6, description: 1000, title: 160, taskDescription: 40_000, labels: 8, label: 24 } as const;

export interface WorkProject {
  id: string;
  key: string;
  name: string;
  description: string | null;
  color: WorkColor;
  status: WorkProjectStatus;
  leadId: string | null;
  startDate: string | null;
  dueDate: string | null;
  taskSeq: number;
  createdAt: string;
  updatedAt: string;
}

export type WorkProjectSummary = WorkProject & { taskCount: number; doneCount: number };

export interface WorkTask {
  id: string;
  projectId: string;
  number: number;
  title: string;
  /** Rich text (editor JSON) or null. */
  description: JSONContent | null;
  status: TaskStatus;
  priority: TaskPriority;
  position: number;
  assigneeId: string | null;
  /** Own colour; null = the project's colour. */
  color: WorkColor | null;
  createdById: string | null;
  labels: string[];
  startDate: string | null;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WorkPerson {
  id: string;
  name: string;
}

export interface WorkProjectInput {
  key?: string;
  name: string;
  description: string | null;
  color: WorkColor;
  status: WorkProjectStatus;
  leadId: string | null;
  startDate: string | null;
  dueDate: string | null;
}

export interface WorkTaskInput {
  title: string;
  description: JSONContent | null;
  priority: TaskPriority;
  assigneeId: string | null;
  color: WorkColor | null;
  labels: string[];
  startDate: string | null;
  dueDate: string | null;
}

/**
 * Tailwind classes per colour (static strings so Tailwind can see them).
 * `solid` = opaque calendar bar, `line` = left stripe on a board card.
 */
export const WORK_COLOR_CLASSES: Record<WorkColor, { dot: string; chip: string; solid: string; line: string }> = {
  indigo: { dot: "bg-indigo-400", chip: "bg-indigo-500/16 text-indigo-300", solid: "bg-indigo-500 text-white", line: "border-l-indigo-400" },
  lime: { dot: "bg-lime-400", chip: "bg-lime-400/16 text-lime-300", solid: "bg-lime-400 text-ink-950", line: "border-l-lime-400" },
  mint: { dot: "bg-mint-500", chip: "bg-mint-500/16 text-mint-500", solid: "bg-mint-500 text-ink-950", line: "border-l-mint-500" },
  amber: { dot: "bg-amber-500", chip: "bg-amber-500/16 text-amber-500", solid: "bg-amber-500 text-ink-950", line: "border-l-amber-500" },
  coral: { dot: "bg-coral-500", chip: "bg-coral-500/16 text-coral-500", solid: "bg-coral-500 text-ink-950", line: "border-l-coral-500" },
};
