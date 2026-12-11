import type { Post, PostChanges } from "../../domain/post/Post";

/**
 * Publish-date rules (the Figma "Publish date" field + Publish button):
 * - Publishing (draft → published) without a date uses a planned future date if the draft has one
 *   (→ "scheduled"), otherwise now. A date sent explicitly always wins (a past date backdates the post).
 * - A published post can never have an empty date.
 * Mutates and returns `changes`.
 */
export function applyPublishing<T extends PostChanges>(changes: T, current: Post | undefined, now = new Date()): T {
  const status = changes.status ?? current?.status ?? "draft";
  if (status !== "published") return changes;

  const becomingPublished = current?.status !== "published";
  const explicit = changes.publishedAt !== undefined;
  if (explicit && changes.publishedAt) return changes;

  if (becomingPublished && !explicit && current?.publishedAt && current.publishedAt > now) return changes;
  if (becomingPublished || explicit || !current?.publishedAt) changes.publishedAt = now;
  return changes;
}
