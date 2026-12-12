import {
  isPostCategory,
  POST_LIMITS as L,
  type Post,
  type PostContent,
} from "../../domain/post/Post";
import { slugify, SLUG_RE } from "../../domain/project/Project";
import { ValidationError } from "../../domain/shared/DomainError";
import { has, text } from "../shared/validate";
import { countWords, parsePostBody } from "./postBody";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type PostInput = Partial<Record<keyof PostContent | "status", unknown>>;

/**
 * Validates create (no `current`) or partial update (with `current`) input.
 * `status` accepts only draft | published — "scheduled" is published + a future `publishedAt`.
 * Whether publishing sets the date is decided by the use case (it needs the clock and the current post).
 */
export function parsePostInput(input: PostInput, current?: Post): Partial<PostContent> {
  const creating = !current;
  const out: Partial<PostContent> = {};
  const sent = (key: keyof PostContent) => creating || has(input, key);

  if (sent("title")) {
    out.title = text(input.title, L.title);
    if (!out.title) throw new ValidationError("Title is required.", "title_required");
  }
  if (sent("excerpt")) out.excerpt = text(input.excerpt, L.excerpt);
  if (sent("slug")) {
    const raw = text(input.slug, L.slug + 10).replace(/^\/?(blog\/)?/, "");
    out.slug = raw ? raw.toLowerCase() : slugify(out.title ?? current?.title ?? "");
    if (!out.slug) out.slug = "post"; // non-Latin titles can't make a slug — the editor shows and lets you change it
    if (!SLUG_RE.test(out.slug) || out.slug.length > L.slug) {
      throw new ValidationError("Slug may only use a–z, 0–9 and dashes.", "invalid_slug");
    }
  }
  if (sent("body")) {
    out.body = parsePostBody(input.body);
    out.wordCount = countWords(out.body);
  }
  if (sent("category")) {
    if (input.category === undefined && creating) out.category = "guide";
    else if (isPostCategory(input.category)) out.category = input.category;
    else throw new ValidationError("Unknown category.", "invalid_category");
  }
  if (sent("tags")) out.tags = parseTags(input.tags);

  if (sent("status")) {
    if (input.status === undefined && creating) out.status = "draft";
    else if (input.status === "draft" || input.status === "published") out.status = input.status;
    else throw new ValidationError("Status must be draft or published.", "invalid_status");
  }
  if (has(input, "publishedAt")) {
    if (input.publishedAt === null || input.publishedAt === "") out.publishedAt = null;
    else {
      const date = typeof input.publishedAt === "string" ? new Date(input.publishedAt) : null;
      if (!date || Number.isNaN(date.getTime())) {
        throw new ValidationError("Enter a valid publish date.", "invalid_publish_date");
      }
      out.publishedAt = date;
    }
  }
  if (sent("projectId")) {
    const id = input.projectId;
    if (id === undefined || id === null || id === "") out.projectId = null;
    else if (typeof id === "string" && UUID_RE.test(id)) out.projectId = id;
    else throw new ValidationError("Unknown project.", "invalid_project");
  }
  for (const key of ["showFastworkCta", "featured"] as const) {
    if (!sent(key)) continue;
    if (input[key] === undefined && creating) out[key] = key === "showFastworkCta";
    else if (typeof input[key] === "boolean") out[key] = input[key];
    else throw new ValidationError(`${key} must be true or false.`, key === "featured" ? "invalid_featured" : "invalid_cta");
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
