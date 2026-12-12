import { toPostView, type Post, type PostContent, type PostView } from "../../domain/post/Post";
import type { PostRepository } from "../../domain/post/PostRepository";
import { ConflictError } from "../../domain/shared/DomainError";
import { has } from "../shared/validate";
import type { PostProjects } from "./postProject";
import { applyPublishing } from "./publishing";
import { parsePostInput, type PostInput } from "./postInput";

export interface PostAuthor {
  id: string;
  name: string;
}

/** "New post" — starts as a draft unless `status: "published"` is sent. */
export class CreatePost {
  constructor(
    private readonly posts: PostRepository,
    private readonly projects: PostProjects,
  ) {}

  async execute(input: PostInput, author: PostAuthor): Promise<PostView<Post>> {
    const data = applyPublishing(parsePostInput(input), undefined) as PostContent;
    data.publishedAt ??= null;
    await this.projects.ensureExists(data.projectId);

    if (has(input, "slug") && String(input.slug ?? "").trim()) {
      if (await this.posts.findBySlug(data.slug)) {
        throw new ConflictError("This slug is already used by another post.", "slug_taken");
      }
    } else {
      data.slug = await this.freeSlug(data.slug);
    }
    const created = await this.posts.create({ ...data, authorId: author.id, authorName: author.name });
    return toPostView(created, new Date(), await this.projects.ref(created.projectId));
  }

  /** Auto-derived slugs get `-2`, `-3`… instead of failing. */
  private async freeSlug(base: string): Promise<string> {
    let slug = base;
    for (let n = 2; await this.posts.findBySlug(slug); n++) slug = `${base.slice(0, 70)}-${n}`;
    return slug;
  }
}
