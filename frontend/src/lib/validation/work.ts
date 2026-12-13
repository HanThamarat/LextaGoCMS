import { z } from "zod";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate } from "@/lib/format";
import { TASK_PRIORITIES, TASK_STATUSES, WORK_COLORS, WORK_CUSTOM_COLOR, WORK_LIMITS as L, WORK_PROJECT_STATUSES } from "@/store/work/types";

type V = Dictionary["admin"]["work"]["validation"];

/** Empty string (field left blank) or a real calendar day. */
const optionalDay = (v: V) =>
  z
    .string()
    .trim()
    .refine((s) => s === "" || (/^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`))), { error: v.dateInvalid });

const order = (v: V) => ({
  check: (d: { startDate: string; dueDate: string }) => !d.startDate || !d.dueDate || d.dueDate >= d.startDate,
  message: { error: v.datesOrder, path: ["dueDate"] },
});

/** A preset name or a custom `#rrggbb` — typed as `WorkColor` so form values can go straight to the API. */
const workColorField = z.union([
  z.enum(WORK_COLORS),
  z.custom<`#${string}`>((c) => typeof c === "string" && WORK_CUSTOM_COLOR.test(c)),
]);

/** Create / edit project. Mirrors backend workInput.ts → parseProjectFields. */
export const workProjectSchema = (v: V) => {
  const max = (n: number) => z.string().trim().max(n, { error: interpolate(v.tooLong, { max: n }) });
  const o = order(v);
  return z
    .object({
      name: max(L.name).min(1, { error: v.nameRequired }),
      key: z.string().trim().toUpperCase().refine((s) => s === "" || /^[A-Z][A-Z0-9]{1,5}$/.test(s), { error: v.keyInvalid }),
      description: max(L.description),
      color: workColorField,
      status: z.enum(WORK_PROJECT_STATUSES),
      leadId: z.string(),
      startDate: optionalDay(v),
      dueDate: optionalDay(v),
    })
    .refine(o.check, o.message);
};
export type WorkProjectFormValues = z.infer<ReturnType<typeof workProjectSchema>>;

/** Create / edit task. Mirrors backend workInput.ts → parseTaskFields. */
export const workTaskSchema = (v: V) => {
  const max = (n: number) => z.string().trim().max(n, { error: interpolate(v.tooLong, { max: n }) });
  const o = order(v);
  return z
    .object({
      projectId: z.string(),
      title: max(L.title).min(1, { error: v.titleRequired }),
      status: z.enum(TASK_STATUSES),
      priority: z.enum(TASK_PRIORITIES),
      assigneeId: z.string(),
      /** "" = the project's colour. */
      color: z.union([z.literal(""), workColorField]),
      labels: z.array(z.string()).max(L.labels),
      startDate: optionalDay(v),
      dueDate: optionalDay(v),
    })
    .refine(o.check, o.message);
};
export type WorkTaskFormValues = z.infer<ReturnType<typeof workTaskSchema>>;
