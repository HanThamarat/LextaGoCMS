import type { PostBody } from "../post/Post";

/** Work — internal delivery projects and their tasks (Project workspace). Pure domain: no ORM, no HTTP. */
export const TASK_STATUSES = ["todo", "in_progress", "review", "done"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const WORK_PROJECT_STATUSES = ["active", "on_hold", "completed", "archived"] as const;
export type WorkProjectStatus = (typeof WORK_PROJECT_STATUSES)[number];

export const WORK_COLORS = ["indigo", "lime", "mint", "amber", "coral"] as const;
export type WorkColorPreset = (typeof WORK_COLORS)[number];
/** A preset name, or a custom colour as `#rrggbb` (lowercase). */
export type WorkColor = WorkColorPreset | `#${string}`;
export const WORK_CUSTOM_COLOR = /^#[0-9a-f]{6}$/;

export const WORK_LIMITS = {
  name: 80,
  key: 6,
  description: 1000,
  title: 160,
  /** Serialized size of a task description (editor JSON), in characters. */
  taskDescription: 40_000,
  labels: 8,
  label: 24,
} as const;

/** 2–6 capital letters / digits, starting with a letter: "LXT", "WEB2". */
export const PROJECT_KEY_RE = /^[A-Z][A-Z0-9]{1,5}$/;
/** A calendar day, "2026-12-31". */
export const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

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
  /** Last issued task number (LXT-<n>). */
  taskSeq: number;
  createdAt: Date;
  updatedAt: Date;
}

export type WorkProjectSummary = WorkProject & { taskCount: number; doneCount: number };

export type NewWorkProject = Pick<WorkProject, "key" | "name" | "color" | "status"> &
  Partial<Pick<WorkProject, "description" | "leadId" | "startDate" | "dueDate">>;
export type WorkProjectPatch = Partial<Omit<NewWorkProject, "key">>;

/** A task description: rich-text editor JSON, sanitized by `parseTaskDescription`. */
export type TaskDoc = PostBody;

export interface WorkTask {
  id: string;
  projectId: string;
  /** Per-project number → shown as `${project.key}-${number}`. */
  number: number;
  title: string;
  description: TaskDoc | null;
  status: TaskStatus;
  priority: TaskPriority;
  /** Order inside its board column, ascending. */
  position: number;
  assigneeId: string | null;
  /** Own colour for the calendar bar / card stripe; null = the project's colour. */
  color: WorkColor | null;
  createdById: string | null;
  labels: string[];
  startDate: string | null;
  dueDate: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type NewWorkTask = Pick<WorkTask, "title"> &
  Partial<Pick<WorkTask, "description" | "status" | "priority" | "assigneeId" | "color" | "labels" | "startDate" | "dueDate">>;
export type WorkTaskPatch = Partial<Omit<NewWorkTask, "status">>;

export const isTaskStatus = (v: unknown): v is TaskStatus => typeof v === "string" && (TASK_STATUSES as readonly string[]).includes(v);
export const isTaskPriority = (v: unknown): v is TaskPriority => typeof v === "string" && (TASK_PRIORITIES as readonly string[]).includes(v);
export const isWorkProjectStatus = (v: unknown): v is WorkProjectStatus =>
  typeof v === "string" && (WORK_PROJECT_STATUSES as readonly string[]).includes(v);
export const isWorkColor = (v: unknown): v is WorkColor =>
  typeof v === "string" && ((WORK_COLORS as readonly string[]).includes(v) || WORK_CUSTOM_COLOR.test(v));
/** Lowercases a `#RRGGBB` input so it matches the stored form; presets pass through. */
export const normalizeWorkColor = (v: unknown): unknown => (typeof v === "string" ? v.trim().toLowerCase() : v);

/** True for a real calendar day (rejects "2026-02-31"). */
export function isDay(v: unknown): v is string {
  if (typeof v !== "string" || !DAY_RE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}
