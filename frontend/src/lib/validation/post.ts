import { z } from "zod";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate } from "@/lib/format";
import { POST_CATEGORIES, POST_LIMITS as L } from "@/store/posts/types";
import { SLUG_RE } from "./project";

type V = Dictionary["admin"]["blog"]["editor"]["validation"];

/**
 * Title + the "Post settings" sidebar. Mirrors backend postInput.ts limits. The article body, status and
 * cover are not form fields (the editor / buttons own them). Fields autosave once they validate.
 */
export const postSettingsSchema = (v: V) => {
  const max = (n: number) => z.string().trim().max(n, { error: interpolate(v.tooLong, { max: n }) });
  return z.object({
    title: max(L.title).min(1, { error: v.titleRequired }),
    slug: max(L.slug).refine((s) => s === "" || SLUG_RE.test(s), { error: v.slugInvalid }),
    excerpt: max(L.excerpt),
    category: z.enum(POST_CATEGORIES),
    /** "" = no project. */
    projectId: z.string(),
    tags: z.array(z.string()).max(L.tags, { error: interpolate(v.tooManyTags, { max: L.tags }) }),
    /** `datetime-local` value, "" = none. */
    publishDate: z.string().refine((s) => s === "" || !Number.isNaN(new Date(s).getTime()), { error: v.dateInvalid }),
    showFastworkCta: z.boolean(),
    featured: z.boolean(),
  });
};
export type PostSettingsValues = z.infer<ReturnType<typeof postSettingsSchema>>;

/** Client-side image check (cover and inline images; the API re-checks the real file type). */
export function postImageProblem(file: File, v: V): string | null {
  if (!["image/png", "image/jpeg"].includes(file.type)) return v.imageType;
  if (file.size > L.imageBytes) return v.imageSize;
  return null;
}
