import { toPostView, type Post, type PostChanges, type PostView } from "../../domain/post/Post";
import type { PostRepository } from "../../domain/post/PostRepository";
import { ConflictError, NotFoundError } from "../../domain/shared/DomainError";
import { has } from "../shared/validate";
import type { PostProjects } from "./postProject";
import { applyPublishing } from "./publishing";
import { parsePostInput, type PostInput } from "./postInput";

/** Editor autosave / "Publish" / settings sidebar. Partial update — send only what changed. */
export class UpdatePost {
  constructor(
    private readonly posts: PostRepository,
    private readonly projects: PostProjects,
  ) {}

  async execute(id: string, input: PostInput): Promise<PostView<Post>> {
    const current = await this.posts.findById(id);
    if (!current) throw new NotFoundError("Post not found.", "post_not_found");

    const changes: PostChanges = applyPublishing(parsePostInput(input, current), current);
    await this.projects.ensureExists(changes.projectId);
    // An emptied slug means "derive it from the title" — and never fail on a clash, just add -2, -3…
    if (has(input, "slug") && !String(input.slug ?? "").trim() && changes.slug) {
      changes.slug = await this.freeSlug(changes.slug, id);
    }
    if (changes.slug && changes.slug !== current.slug) {
      const other = await this.posts.findBySlug(changes.slug);
      if (other && other.id !== id) throw new ConflictError("This slug is already used by another post.", "slug_taken");
    }
    const updated = await this.posts.update(id, changes);
    if (!updated) throw new NotFoundError("Post not found.", "post_not_found");
    return toPostView(updated, new Date(), await this.projects.ref(updated.projectId));
  }

  private async freeSlug(base: string, selfId: string): Promise<string> {
    let slug = base;
    for (let n = 2; ; n++) {
      const other = await this.posts.findBySlug(slug);
      if (!other || other.id === selfId) return slug;
      slug = `${base.slice(0, 70)}-${n}`;
    }
  }
}
