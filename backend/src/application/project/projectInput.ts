import {
  isProjectAccent,
  isProjectStatus,
  PROJECT_LIMITS as L,
  slugify,
  SLUG_RE,
  type Project,
  type ProjectContent,
} from "../../domain/project/Project";
import { ValidationError } from "../../domain/shared/DomainError";
import { has, localized, text } from "../shared/validate";

export type ProjectInput = Partial<Record<keyof ProjectContent, unknown>>;

/**
 * Validates create (no `current`) or partial update (with `current`) input.
 * Returns only the fields that were sent (update) or every field with defaults (create).
 */
export function parseProjectInput(input: ProjectInput, current?: Project): Partial<ProjectContent> {
  const creating = !current;
  const out: Partial<ProjectContent> = {};
  const sent = (key: keyof ProjectContent) => creating || has(input, key);

  if (sent("title")) {
    out.title = text(input.title, L.title);
    if (!out.title) throw new ValidationError("Title is required.", "title_required");
  }
  if (sent("subtitle")) {
    out.subtitle = localized(input.subtitle, L.subtitle, current?.subtitle);
    if (!out.subtitle.en) throw new ValidationError("English subtitle is required.", "subtitle_required");
  }
  if (sent("category")) {
    out.category = localized(input.category, L.category, current?.category);
    if (!out.category.en) throw new ValidationError("English category is required.", "category_required");
  }
  if (sent("summary")) out.summary = localized(input.summary, L.summary, current?.summary);

  if (sent("slug")) {
    const raw = text(input.slug, L.slug + 10).replace(/^\/?(work\/)?/, "");
    out.slug = raw ? raw.toLowerCase() : slugify(out.title ?? current?.title ?? "");
    if (!SLUG_RE.test(out.slug) || out.slug.length > L.slug) {
      throw new ValidationError("Slug may only use a–z, 0–9 and dashes.", "invalid_slug");
    }
  }
  if (sent("tags")) out.tags = parseTags(input.tags);
  if (sent("link")) out.link = parseLink(input.link);

  if (sent("accent")) {
    if (input.accent === undefined && creating) out.accent = "indigo";
    else if (isProjectAccent(input.accent)) out.accent = input.accent;
    else throw new ValidationError("Unknown cover colour.", "invalid_accent");
  }
  if (sent("status")) {
    if (input.status === undefined && creating) out.status = "draft";
    else if (isProjectStatus(input.status)) out.status = input.status;
    else throw new ValidationError("Unknown status.", "invalid_status");
  }
  if (sent("featured")) {
    if (input.featured === undefined && creating) out.featured = false;
    else if (typeof input.featured === "boolean") out.featured = input.featured;
    else throw new ValidationError("Featured must be true or false.", "invalid_featured");
  }
  return out;
}

function parseTags(value: unknown): string[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new ValidationError("Tags must be a list.", "invalid_tags");
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const item of value) {
    const tag = text(item, L.tag);
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
  }
  if (tags.length > L.tags) throw new ValidationError(`At most ${L.tags} tags.`, "too_many_tags");
  return tags;
}

/** Empty → null. "figma.com/…" gets https:// added. Only http(s) links are allowed. */
function parseLink(value: unknown): string | null {
  const raw = text(value, L.link);
  if (!raw) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
    return url.toString();
  } catch {
    throw new ValidationError("Please enter a valid link.", "invalid_link");
  }
}
