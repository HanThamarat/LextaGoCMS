import { toPostView, type Post, type PostView } from "../../domain/post/Post";
import type { PostRepository } from "../../domain/post/PostRepository";
import type { PostProjects } from "./postProject";
import { NotFoundError } from "../../domain/shared/DomainError";

/** Editor load — the only read that includes the body. */
export class GetPost {
  constructor(
    private readonly posts: PostRepository,
    private readonly projects: PostProjects,
  ) {}

  async execute(id: string): Promise<PostView<Post>> {
    const post = await this.posts.findById(id);
    if (!post) throw new NotFoundError("Post not found.", "post_not_found");
    return toPostView(post, new Date(), await this.projects.ref(post.projectId));
  }
}
