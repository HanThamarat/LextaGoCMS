import type { PostRepository } from "../../domain/post/PostRepository";
import { NotFoundError } from "../../domain/shared/DomainError";
import type { FileStorage } from "../../domain/shared/FileStorage";
import { imageUrls } from "./postBody";

/** Deletes the post, its cover and the images inside the article. */
export class DeletePost {
  constructor(
    private readonly posts: PostRepository,
    private readonly storage: FileStorage,
  ) {}

  async execute(id: string): Promise<void> {
    const post = await this.posts.findById(id);
    if (!post || !(await this.posts.delete(id))) throw new NotFoundError("Post not found.", "post_not_found");
    const files = [...(post.coverUrl ? [post.coverUrl] : []), ...imageUrls(post.body)];
    await Promise.all(files.map((url) => this.storage.remove(url)));
  }
}
