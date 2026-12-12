import { z } from "zod";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate } from "@/lib/format";
import { LEAD_LIMITS as L, LEAD_SOURCES, LEAD_STAGES } from "@/store/leads/types";

type V = Dictionary["admin"]["leads"]["validation"];

/** Add / edit lead form. Mirrors backend leadInput.ts; `budget` is whole THB (empty = none). */
export const leadSchema = (v: V) => {
  const max = (n: number) => z.string().trim().max(n, { error: interpolate(v.tooLong, { max: n }) });
  return z.object({
    name: max(L.name).min(1, { error: v.nameRequired }),
    email: max(L.email).min(1, { error: v.emailRequired }).pipe(z.email({ error: v.emailInvalid })),
    scope: max(L.scope).min(1, { error: v.scopeRequired }),
    source: z.enum(LEAD_SOURCES),
    stage: z.enum(LEAD_STAGES),
    budget: z
      .string()
      .trim()
      .refine((s) => s === "" || (/^\d+$/.test(s) && Number(s) <= L.maxBudget), { error: v.budgetInvalid }),
    notes: max(L.notes),
  });
};
export type LeadFormValues = z.infer<ReturnType<typeof leadSchema>>;
