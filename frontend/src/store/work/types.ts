import type { CSSProperties } from "react";
import type { JSONContent } from "@tiptap/core";

/** Mirrors backend domain/work/Work.ts. Dates are calendar days ("2026-12-31"), not timestamps. */
export const TASK_STATUSES = ["todo", "in_progress", "review", "done"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const WORK_PROJECT_STATUSES = ["active", "on_hold", "completed", "archived"] as const;
export type WorkProjectStatus = (typeof WORK_PROJECT_STATUSES)[number];

export const WORK_COLORS = ["indigo", "lime", "mint", "amber", "coral"] as const;
export type WorkColorPreset = (typeof WORK_COLORS)[number];
/** A preset name, or a custom colour as `#rrggbb` (lowercase). Mirrors the backend. */
export type WorkColor = WorkColorPreset | `#${string}`;
export const WORK_CUSTOM_COLOR = /^#[0-9a-f]{6}$/;
export const isCustomColor = (c: string): c is `#${string}` => WORK_CUSTOM_COLOR.test(c);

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
export const WORK_COLOR_CLASSES: Record<WorkColorPreset, { dot: string; chip: string; solid: string; line: string }> = {
  indigo: { dot: "bg-indigo-400", chip: "bg-indigo-500/16 text-indigo-ink", solid: "bg-indigo-500 text-white", line: "border-l-indigo-400" },
  lime: { dot: "bg-lime-400", chip: "bg-lime-400/16 text-lime-ink", solid: "bg-lime-400 text-on-lime", line: "border-l-lime-400" },
  mint: { dot: "bg-mint-500", chip: "bg-mint-500/16 text-mint-500", solid: "bg-mint-500 text-on-lime", line: "border-l-mint-500" },
  amber: { dot: "bg-amber-500", chip: "bg-amber-500/16 text-amber-500", solid: "bg-amber-500 text-on-lime", line: "border-l-amber-500" },
  coral: { dot: "bg-coral-500", chip: "bg-coral-500/16 text-coral-500", solid: "bg-coral-500 text-on-lime", line: "border-l-coral-500" },
};

export interface WorkColorStyle {
  dot: string;
  chip: string;
  solid: string;
  line: string;
  /** Apply on the same element as the classes — carries `--wc` for a custom colour, undefined for a preset. */
  style: CSSProperties | undefined;
}

/** Black or white text, whichever reads better on `hex`. */
export function readableOn(hex: string): "text-on-lime" | "text-white" {
  const n = parseInt(hex.slice(1), 16);
  const lin = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const l = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return l > 0.35 ? "text-on-lime" : "text-white";
}

/** Classes (+ style) for a preset or custom colour. Custom colours go through the `--wc` CSS variable. */
export function workColor(color: WorkColor): WorkColorStyle {
  if (!isCustomColor(color)) return { ...WORK_COLOR_CLASSES[color], style: undefined };
  return {
    dot: "bg-(--wc)",
    chip: "bg-[color-mix(in_srgb,var(--wc)_16%,transparent)] text-(--wc)",
    solid: `bg-(--wc) ${readableOn(color)}`,
    line: "border-l-(--wc)",
    style: { "--wc": color } as CSSProperties,
  };
}
