import { EntitySchema } from "typeorm";
import { POST_CATEGORIES, POST_LIMITS, POST_STATUSES, type Post } from "../../../domain/post/Post";

/**
 * Persistence mapping for the domain Post. `body` is the editor JSON (jsonb) and is `select: false` so list
 * queries stay light — load it explicitly (`addSelect("post.body")`) when a single post is opened.
 */
export const PostSchema = new EntitySchema<Post>({
  name: "Post",
  tableName: "posts",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    slug: { type: "varchar", length: POST_LIMITS.slug, unique: true },
    title: { type: "varchar", length: POST_LIMITS.title },
    excerpt: { type: "varchar", length: POST_LIMITS.excerpt, default: "" },
    body: { type: "jsonb", select: false },
    category: { type: "enum", enum: POST_CATEGORIES, enumName: "post_category", default: "guide" },
    tags: { type: "text", array: true, default: () => "'{}'" },
    coverUrl: { name: "cover_url", type: "varchar", length: 300, nullable: true },
    status: { type: "enum", enum: POST_STATUSES, enumName: "post_status", default: "draft" },
    publishedAt: { name: "published_at", type: "timestamptz", nullable: true },
    wordCount: { name: "word_count", type: "integer", default: 0 },
    showFastworkCta: { name: "show_fastwork_cta", type: "boolean", default: true },
    featured: { type: "boolean", default: false },
    projectId: { name: "project_id", type: "uuid", nullable: true },
    authorId: { name: "author_id", type: "uuid", nullable: true },
    authorName: { name: "author_name", type: "varchar", length: 120 },
    createdAt: { name: "created_at", type: "timestamptz", createDate: true },
    updatedAt: { name: "updated_at", type: "timestamptz", updateDate: true },
  },
  indices: [
    { name: "IDX_posts_published_at", columns: ["publishedAt"] },
    { name: "IDX_posts_status", columns: ["status"] },
  ],
});
