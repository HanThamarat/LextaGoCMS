import type { Request, Response } from "express";
import type { CreatePost } from "../../../application/post/CreatePost";
import type { DeletePost } from "../../../application/post/DeletePost";
import type { GetPost } from "../../../application/post/GetPost";
import type { ListPosts } from "../../../application/post/ListPosts";
import type { RemovePostCover, UploadPostCover, UploadPostImage } from "../../../application/post/UploadPostImages";
import type { UpdatePost } from "../../../application/post/UpdatePost";

type IdRequest = Request<{ id: string }>;

/** Thin HTTP adapter for Admin · Insights / Blog. */
export class PostController {
  constructor(
    private readonly useCases: {
      list: ListPosts;
      get: GetPost;
      create: CreatePost;
      update: UpdatePost;
      remove: DeletePost;
      uploadImage: UploadPostImage;
      uploadCover: UploadPostCover;
      removeCover: RemovePostCover;
    },
  ) {}

  list = async (req: Request, res: Response) => {
    res.json(await this.useCases.list.execute(req.query));
  };

  get = async (req: IdRequest, res: Response) => {
    res.json({ post: await this.useCases.get.execute(req.params.id) });
  };

  create = async (req: Request, res: Response) => {
    const { id, name } = req.user!; // requirePermission ran first
    res.status(201).json({ post: await this.useCases.create.execute(req.body ?? {}, { id, name }) });
  };

  update = async (req: IdRequest, res: Response) => {
    res.json({ post: await this.useCases.update.execute(req.params.id, req.body ?? {}) });
  };

  remove = async (req: IdRequest, res: Response) => {
    await this.useCases.remove.execute(req.params.id);
    res.status(204).end();
  };

  uploadImage = async (req: Request, res: Response) => {
    res.status(201).json(await this.useCases.uploadImage.execute(req.file ? { data: req.file.buffer } : undefined));
  };

  uploadCover = async (req: IdRequest, res: Response) => {
    const file = req.file ? { data: req.file.buffer } : undefined;
    res.json({ post: await this.useCases.uploadCover.execute(req.params.id, file) });
  };

  removeCover = async (req: IdRequest, res: Response) => {
    res.json({ post: await this.useCases.removeCover.execute(req.params.id) });
  };
}
