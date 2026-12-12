import type { JSONContent } from "@tiptap/core";

/** Mirrors backend domain/post/Post.ts. */
export const POST_CATEGORIES = ["case-study", "guide", "fastwork", "ux-ui", "engineering"] as const;
export type PostCategory = (typeof POST_CATEGORIES)[number];

/** `scheduled` = published with a future `publishedAt` (derived by the API). */
export type PostStatus = "draft" | "published" | "scheduled";

/** Same as backend POST_LIMITS — keep in sync. */
export const POST_LIMITS = {
  title: 150,
  excerpt: 300,
  slug: 80,
  tag: 32,
  tags: 10,
  imageBytes: 5 * 1024 * 1024,
} as const;

/** A row of the list — no body. */
export interface PostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: PostCategory;
  tags: string[];
  coverUrl: string | null;
  status: PostStatus;
  publishedAt: string | null;
  wordCount: number;
  readMinutes: number;
  showFastworkCta: boolean;
  featured: boolean;
  projectId: string | null;
  /** The project this post is about (null = none). */
  project: { id: string; title: string; slug: string } | null;
  authorId: string | null;
  authorName: string;
  createdAt: string;
  updatedAt: string;
}

/** What `GET /posts/:id` returns: the row plus the TipTap document. */
export interface Post extends PostSummary {
  body: JSONContent;
}

export interface PostList {
  posts: PostSummary[];
  /** Tab numbers across all posts (not the current filter). */
  counts: { all: number; published: number; draft: number; scheduled: number };
  summary: {
    publishedThisQuarter: number;
    avgReadSeconds: number | null;
    /** null = not tracked yet ("Soon — not connected") */
    views: number | null;
    leadsFromBlog: number | null;
  };
}

export type PostSort = "newest" | "oldest";
export interface PostListArgs {
  category?: PostCategory;
  projectId?: string;
  sort?: PostSort;
}

/** Create needs only `title`; update sends just what changed. `status` is draft | published (scheduled = published + future date). */
export interface PostInput {
  title: string;
  slug: string;
  excerpt: string;
  body: JSONContent;
  category: PostCategory;
  tags: string[];
  status: "draft" | "published";
  publishedAt: string | null;
  showFastworkCta: boolean;
  featured: boolean;
  /** null clears the link. */
  projectId: string | null;
}
