import type { Request, Response } from "express";
import type { CreateProject } from "../../../application/project/CreateProject";
import type { DeleteProject } from "../../../application/project/DeleteProject";
import type { GetProject } from "../../../application/project/GetProject";
import type { ListProjects } from "../../../application/project/ListProjects";
import type { ReorderProjects } from "../../../application/project/ReorderProjects";
import type { RemoveProjectCover, UploadProjectCover } from "../../../application/project/UploadProjectCover";
import type { UpdateProject } from "../../../application/project/UpdateProject";

type IdRequest = Request<{ id: string }>;

/** Thin HTTP adapter for Admin · Projects (CMS). */
export class ProjectController {
  constructor(
    private readonly useCases: {
      list: ListProjects;
      get: GetProject;
      create: CreateProject;
      update: UpdateProject;
      remove: DeleteProject;
      reorder: ReorderProjects;
      uploadCover: UploadProjectCover;
      removeCover: RemoveProjectCover;
    },
  ) {}

  list = async (req: Request, res: Response) => {
    res.json({ projects: await this.useCases.list.execute(req.query) });
  };

  get = async (req: IdRequest, res: Response) => {
    res.json({ project: await this.useCases.get.execute(req.params.id) });
  };

  create = async (req: Request, res: Response) => {
    res.status(201).json({ project: await this.useCases.create.execute(req.body ?? {}) });
  };

  update = async (req: IdRequest, res: Response) => {
    res.json({ project: await this.useCases.update.execute(req.params.id, req.body ?? {}) });
  };

  remove = async (req: IdRequest, res: Response) => {
    await this.useCases.remove.execute(req.params.id);
    res.status(204).end();
  };

  reorder = async (req: Request, res: Response) => {
    res.json({ projects: await this.useCases.reorder.execute(req.body?.ids) });
  };

  uploadCover = async (req: IdRequest, res: Response) => {
    const file = req.file ? { data: req.file.buffer } : undefined;
    res.json({ project: await this.useCases.uploadCover.execute(req.params.id, file) });
  };

  removeCover = async (req: IdRequest, res: Response) => {
    res.json({ project: await this.useCases.removeCover.execute(req.params.id) });
  };
}
