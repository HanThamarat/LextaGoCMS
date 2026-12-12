import type { NewPost, Post, PostChanges, PostCategory, PostStatus, PostSummary } from "./Post";

export type PostSort = "newest" | "oldest";

export interface PostFilter {
  /** Derived status: scheduled = published with a future date. */
  status?: PostStatus;
  category?: PostCategory;
  projectId?: string;
  sort?: PostSort;
}

/** Numbers for the stat cards and the tab counts (always across all posts, not the current filter). */
export interface PostStats {
  counts: { all: number; published: number; draft: number; scheduled: number };
  /** Live posts whose publish date falls in the current calendar quarter (studio time zone). */
  publishedThisQuarter: number;
  /** Average word count of live posts, null when there are none. */
  avgWordCount: number | null;
}

/** Port — implemented in infrastructure (TypeORM). */
export interface PostRepository {
  create(data: NewPost): Promise<Post>;
  findById(id: string): Promise<Post | null>;
  findBySlug(slug: string): Promise<PostSummary | null>;
  /** No bodies. Newest = by publish date (drafts by created date), newest first. */
  findMany(filter?: PostFilter): Promise<PostSummary[]>;
  stats(): Promise<PostStats>;
  update(id: string, changes: PostChanges): Promise<Post | null>;
  delete(id: string): Promise<boolean>;
}
