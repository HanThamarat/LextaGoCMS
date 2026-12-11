import { z } from "zod";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate } from "@/lib/format";
import { PROJECT_ACCENTS, PROJECT_LIMITS as L } from "@/store/projects/types";

type V = Dictionary["admin"]["projects"]["validation"];

/** Same as backend SLUG_RE (domain/project/Project.ts). */
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Edit drawer form. Mirrors backend projectInput.ts limits; `status` is chosen by the button pressed. */
export const projectSchema = (v: V) => {
  const max = (n: number) => z.string().trim().max(n, { error: interpolate(v.tooLong, { max: n }) });
  const localized = (n: number, requiredMessage?: string) =>
    z.object({
      en: requiredMessage ? max(n).min(1, { error: requiredMessage }) : max(n),
      th: max(n),
      ru: max(n),
    });
  return z.object({
    title: max(L.title).min(1, { error: v.titleRequired }),
    slug: max(L.slug).refine((s) => s === "" || SLUG_RE.test(s), { error: v.slugInvalid }),
    link: max(L.link),
    subtitle: localized(L.subtitle, v.subtitleRequired),
    category: localized(L.category, v.categoryRequired),
    summary: localized(L.summary),
    tags: z.array(z.string()).max(L.tags, { error: interpolate(v.tooManyTags, { max: L.tags }) }),
    accent: z.enum(PROJECT_ACCENTS),
    featured: z.boolean(),
  });
};
export type ProjectFormValues = z.infer<ReturnType<typeof projectSchema>>;

/** Client-side cover check (the API re-checks the real file type). */
export function coverProblem(file: File, v: V): string | null {
  if (!["image/png", "image/jpeg"].includes(file.type)) return v.coverType;
  if (file.size > L.coverBytes) return v.coverSize;
  return null;
}
