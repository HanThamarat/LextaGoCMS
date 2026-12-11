import { z } from "zod";
import type { Dictionary } from "@/i18n/dictionaries/en";

type V = Dictionary["quote"]["form"]["validation"];

/** "Quick brief" form — limits mirror backend CreateLead. */
export const briefSchema = (v: V) =>
  z.object({
    name: z.string().trim().min(1, { error: v.nameRequired }).max(120),
    email: z.string().trim().min(1, { error: v.emailRequired }).pipe(z.email({ error: v.emailInvalid })),
    scope: z.string().trim().min(1, { error: v.scopeRequired }).max(500),
  });
export type BriefValues = z.infer<ReturnType<typeof briefSchema>>;
