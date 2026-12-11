/** Post — a blog article (Admin · Insights / Blog). Single language (not localized). Pure domain. */
export const POST_STATUSES = ["draft", "published"] as const;
/** What is stored. "Scheduled" is derived: published + a `publishedAt` in the future (see `postStatus`). */
export type StoredPostStatus = (typeof POST_STATUSES)[number];
export const POST_DISPLAY_STATUSES = ["draft", "published", "scheduled"] as const;
export type PostStatus = (typeof POST_DISPLAY_STATUSES)[number];

/** Figma category pills. Labels are translated by the frontend. */
export const POST_CATEGORIES = ["case-study", "guide", "fastwork", "ux-ui", "engineering"] as const;
export type PostCategory = (typeof POST_CATEGORIES)[number];

export const POST_LIMITS = {
  title: 150,
  excerpt: 300,
  slug: 80,
  tag: 32,
  tags: 10,
  /** Serialized body (TipTap JSON) cap. */
  bodyBytes: 512 * 1024,
  /** Cover and inline images: PNG / JPG, max 5 MB. */
  imageBytes: 5 * 1024 * 1024,
} as const;

/** Average adult reading speed, used for "4 min read". */
export const WORDS_PER_MINUTE = 200;

/** TipTap / ProseMirror document, sanitized by `parsePostBody` (whitelisted nodes, marks and attrs only). */
export interface PostBody {
  type: "doc";
  content: PostNode[];
}
export interface PostNode {
  type: string;
  attrs?: Record<string, string | number | boolean | null>;
  content?: PostNode[];
  marks?: { type: string; attrs?: Record<string, string> }[];
  text?: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: PostBody;
  category: PostCategory;
  tags: string[];
  coverUrl: string | null;
  status: StoredPostStatus;
  /** Publish date. Drafts may carry a planned date; a published post with a future date is "scheduled". */
  publishedAt: Date | null;
  /** Words in the body — read time is derived from it. */
  wordCount: number;
  /** "Hire us on Fastwork" call-to-action at the end of the article. */
  showFastworkCta: boolean;
  featured: boolean;
  /** The portfolio project this article is about (a case study…). Optional; the post stays if the project is deleted. */
  projectId: string | null;
  authorId: string | null;
  /** Snapshot of the author's name, kept if the member is later removed. */
  authorName: string;
  createdAt: Date;
  updatedAt: Date;
}

/** Row for the list — no body (it can be large). */
export type PostSummary = Omit<Post, "body">;

export type PostContent = Pick<
  Post,
  "slug" | "title" | "excerpt" | "body" | "category" | "tags" | "status" | "publishedAt" | "showFastworkCta" | "featured" | "wordCount" | "projectId"
>;
export type NewPost = PostContent & Pick<Post, "authorId" | "authorName">;
export type PostChanges = Partial<PostContent & Pick<Post, "coverUrl">>;

/** The linked project, as shown next to a post. */
export interface PostProjectRef {
  id: string;
  title: string;
  slug: string;
}

/** What the API returns: the stored post with the derived status, read time and linked project. */
export type PostView<T extends PostSummary = PostSummary> = Omit<T, "status"> & {
  status: PostStatus;
  readMinutes: number;
  project: PostProjectRef | null;
};

export const isPostStatus = (v: unknown): v is PostStatus =>
  typeof v === "string" && (POST_DISPLAY_STATUSES as readonly string[]).includes(v);
export const isPostCategory = (v: unknown): v is PostCategory =>
  typeof v === "string" && (POST_CATEGORIES as readonly string[]).includes(v);

export function postStatus(post: Pick<Post, "status" | "publishedAt">, now = new Date()): PostStatus {
  if (post.status === "draft") return "draft";
  return post.publishedAt && post.publishedAt > now ? "scheduled" : "published";
}

export const readMinutes = (wordCount: number): number => Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));

export function toPostView<T extends PostSummary>(post: T, now = new Date(), project: PostProjectRef | null = null): PostView<T> {
  return { ...post, status: postStatus(post, now), readMinutes: readMinutes(post.wordCount), project };
}
