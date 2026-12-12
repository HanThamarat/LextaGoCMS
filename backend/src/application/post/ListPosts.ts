import { isPostCategory, isPostStatus, toPostView, type PostSummary, type PostView } from "../../domain/post/Post";
import type { PostProjects } from "./postProject";
import type { PostFilter, PostRepository, PostStats } from "../../domain/post/PostRepository";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface PostList {
  posts: PostView[];
  counts: PostStats["counts"];
  /** Stat cards. `views` and `leadsFromBlog` are null until tracking exists (no public site yet). */
  summary: {
    publishedThisQuarter: number;
    avgReadSeconds: number | null;
    views: number | null;
    leadsFromBlog: number | null;
  };
}

/** Admin list: tabs (status), category + sort filters, stat cards and tab counts. */
export class ListPosts {
  constructor(
    private readonly posts: PostRepository,
    private readonly projects: PostProjects,
  ) {}

  async execute(query: { status?: unknown; category?: unknown; projectId?: unknown; sort?: unknown } = {}): Promise<PostList> {
    const filter: PostFilter = {};
    if (isPostStatus(query.status)) filter.status = query.status;
    if (isPostCategory(query.category)) filter.category = query.category;
    if (typeof query.projectId === "string" && UUID_RE.test(query.projectId)) filter.projectId = query.projectId;
    if (query.sort === "oldest" || query.sort === "newest") filter.sort = query.sort;

    const [rows, stats, projects] = await Promise.all([this.posts.findMany(filter), this.posts.stats(), this.projects.byId()]);
    const now = new Date();
    return {
      posts: rows.map((post: PostSummary) => toPostView(post, now, (post.projectId && projects.get(post.projectId)) || null)),
      counts: stats.counts,
      summary: {
        publishedThisQuarter: stats.publishedThisQuarter,
        // read time = words ÷ reading speed, in seconds (Figma "4m 20s")
        avgReadSeconds: stats.avgWordCount === null ? null : Math.round((stats.avgWordCount / 200) * 60),
        views: null,
        leadsFromBlog: null,
      },
    };
  }
}
