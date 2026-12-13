import { ValidationError } from "../../domain/shared/DomainError";
import {
  PROJECT_KEY_RE,
  WORK_LIMITS,
  isDay,
  isTaskPriority,
  isWorkColor,
  normalizeWorkColor,
  isWorkProjectStatus,
  type NewWorkProject,
  type TaskDoc,
  type WorkColor,
  type WorkProjectPatch,
  type WorkTaskPatch,
} from "../../domain/work/Work";
import { parsePostBody } from "../post/postBody";
import { has, text } from "../shared/validate";

function optionalDay(v: unknown, code: string): string | null {
  if (v === null || v === "" || v === undefined) return null;
  if (!isDay(v)) throw new ValidationError("Please enter a valid date.", code);
  return v;
}

function optionalId(v: unknown, code: string): string | null {
  if (v === null || v === "" || v === undefined) return null;
  if (typeof v !== "string" || !/^[0-9a-f-]{36}$/i.test(v)) throw new ValidationError("Unknown person.", code);
  return v;
}

type Node = { type?: string; content?: Node[] };
const hasType = (n: Node, type: string): boolean => n.type === type || !!n.content?.some((c) => hasType(c, type));
const hasText = (n: Node): boolean => n.type === "text" || n.type === "horizontalRule" || !!n.content?.some(hasText);

/**
 * Task description = editor JSON, sanitized by the blog's whitelist (so stored rich text is always safe to render),
 * minus images (tasks have no upload endpoint). Blank documents become null. A plain string is accepted as text lines.
 */
export function parseTaskDescription(value: unknown): TaskDoc | null {
  if (value === null || value === undefined || value === "") return null;
  const raw =
    typeof value === "string"
      ? {
          type: "doc",
          content: value
            .split(/\r?\n/)
            .filter((line) => line.trim())
            .map((line) => ({ type: "paragraph", content: [{ type: "text", text: line }] })),
        }
      : value;
  if (typeof raw !== "object" || Array.isArray(raw)) throw new ValidationError("The description isn't valid.", "invalid_body");
  if (JSON.stringify(raw).length > WORK_LIMITS.taskDescription) throw new ValidationError("The description is too long.", "body_too_large");
  const doc = parsePostBody(raw);
  if (hasType(doc as Node, "image")) throw new ValidationError("Images aren't supported in task descriptions.", "invalid_body");
  return hasText(doc as Node) ? doc : null;
}

function checkSpan(start: string | null | undefined, due: string | null | undefined) {
  if (start && due && due < start) throw new ValidationError("The due date can't be before the start date.", "work_dates_order");
}

/** Editable project fields. `key` is only accepted on create (it prefixes every task number). */
export function parseProjectFields(input: Record<string, unknown>, partial: boolean): WorkProjectPatch & { key?: string } {
  const out: WorkProjectPatch & { key?: string } = {};
  const want = (k: string) => !partial || has(input, k);

  if (!partial) {
    const key = text(input.key, WORK_LIMITS.key).toUpperCase();
    if (!PROJECT_KEY_RE.test(key)) throw new ValidationError("Use 2–6 capital letters or digits, starting with a letter.", "work_key_invalid");
    out.key = key;
  }
  if (want("name")) {
    out.name = text(input.name, WORK_LIMITS.name);
    if (!out.name) throw new ValidationError("Project name is required.", "work_name_required");
  }
  if (has(input, "description")) out.description = text(input.description, WORK_LIMITS.description) || null;
  if (has(input, "color")) {
    const color = normalizeWorkColor(input.color);
    if (!isWorkColor(color)) throw new ValidationError("Unknown colour.", "work_invalid_color");
    out.color = color;
  }
  if (has(input, "status")) {
    if (!isWorkProjectStatus(input.status)) throw new ValidationError("Unknown status.", "work_invalid_status");
    out.status = input.status;
  }
  if (has(input, "leadId")) out.leadId = optionalId(input.leadId, "work_invalid_person");
  if (has(input, "startDate")) out.startDate = optionalDay(input.startDate, "work_invalid_date");
  if (has(input, "dueDate")) out.dueDate = optionalDay(input.dueDate, "work_invalid_date");
  checkSpan(out.startDate, out.dueDate);
  return out;
}

export const newProjectDefaults = (f: ReturnType<typeof parseProjectFields>): NewWorkProject =>
  ({ color: "indigo", status: "active", ...f }) as NewWorkProject;

export function parseTaskFields(input: Record<string, unknown>, partial: boolean): WorkTaskPatch {
  const out: WorkTaskPatch = {};
  const want = (k: string) => !partial || has(input, k);

  if (want("title")) {
    out.title = text(input.title, WORK_LIMITS.title);
    if (!out.title) throw new ValidationError("Title is required.", "work_title_required");
  }
  if (has(input, "description")) out.description = parseTaskDescription(input.description);
  if (has(input, "priority")) {
    if (!isTaskPriority(input.priority)) throw new ValidationError("Unknown priority.", "work_invalid_priority");
    out.priority = input.priority;
  }
  if (has(input, "assigneeId")) out.assigneeId = optionalId(input.assigneeId, "work_invalid_person");
  if (has(input, "color")) {
    if (input.color === null || input.color === "") out.color = null;
    else if (isWorkColor(normalizeWorkColor(input.color))) out.color = normalizeWorkColor(input.color) as WorkColor;
    else throw new ValidationError("Unknown colour.", "work_invalid_color");
  }
  if (has(input, "labels")) {
    if (!Array.isArray(input.labels)) throw new ValidationError("Labels couldn't be saved.", "work_invalid_labels");
    const labels = [...new Set(input.labels.map((l) => text(l, WORK_LIMITS.label)).filter(Boolean))];
    if (labels.length > WORK_LIMITS.labels) throw new ValidationError("Too many labels.", "work_too_many_labels");
    out.labels = labels;
  }
  if (has(input, "startDate")) out.startDate = optionalDay(input.startDate, "work_invalid_date");
  if (has(input, "dueDate")) out.dueDate = optionalDay(input.dueDate, "work_invalid_date");
  checkSpan(out.startDate, out.dueDate);
  return out;
}
