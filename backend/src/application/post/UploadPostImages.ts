import { POST_LIMITS, toPostView, type Post, type PostView } from "../../domain/post/Post";
import type { PostRepository } from "../../domain/post/PostRepository";
import { NotFoundError, ValidationError } from "../../domain/shared/DomainError";
import type { FileStorage } from "../../domain/shared/FileStorage";
import type { PostProjects } from "./postProject";
import { imageExtension } from "../shared/validate";

export interface UploadedFile {
  data: Uint8Array;
}

function checkImage(file: UploadedFile | undefined): "png" | "jpg" {
  if (!file || file.data.length === 0) throw new ValidationError("Choose an image.", "file_required");
  if (file.data.length > POST_LIMITS.imageBytes) throw new ValidationError("The image is larger than 5 MB.", "file_too_large");
  const ext = imageExtension(file.data); // real type from magic bytes
  if (!ext) throw new ValidationError("Use a PNG or JPG image.", "invalid_file_type");
  return ext;
}

/** Editor "Image" block — uploads to storage and returns the URL to put in the body. Not tied to a post yet. */
export class UploadPostImage {
  constructor(private readonly storage: FileStorage) {}

  async execute(file: UploadedFile | undefined): Promise<{ url: string }> {
    const ext = checkImage(file);
    return { url: await this.storage.save("posts", file!.data, ext) };
  }
}

/** "Change cover" — PNG / JPG up to 5 MB. The old file is deleted. */
export class UploadPostCover {
  constructor(
    private readonly posts: PostRepository,
    private readonly storage: FileStorage,
    private readonly projects: PostProjects,
  ) {}

  async execute(id: string, file: UploadedFile | undefined): Promise<PostView<Post>> {
    const ext = checkImage(file);
    const post = await this.posts.findById(id);
    if (!post) throw new NotFoundError("Post not found.", "post_not_found");
    const url = await this.storage.save("posts", file!.data, ext);
    const updated = await this.posts.update(id, { coverUrl: url });
    if (post.coverUrl) await this.storage.remove(post.coverUrl);
    return toPostView(updated!, new Date(), await this.projects.ref(updated!.projectId));
  }
}

export class RemovePostCover {
  constructor(
    private readonly posts: PostRepository,
    private readonly storage: FileStorage,
    private readonly projects: PostProjects,
  ) {}

  async execute(id: string): Promise<PostView<Post>> {
    const post = await this.posts.findById(id);
    if (!post) throw new NotFoundError("Post not found.", "post_not_found");
    if (!post.coverUrl) return toPostView(post, new Date(), await this.projects.ref(post.projectId));
    const updated = await this.posts.update(id, { coverUrl: null });
    await this.storage.remove(post.coverUrl);
    return toPostView(updated!, new Date(), await this.projects.ref(updated!.projectId));
  }
}
