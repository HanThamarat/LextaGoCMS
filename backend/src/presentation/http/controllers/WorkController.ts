import type { Request, Response } from "express";
import type * as W from "../../../application/work/WorkUseCases";

interface UseCases {
  listProjects: W.ListWorkProjects;
  getProject: W.GetWorkProject;
  createProject: W.CreateWorkProject;
  updateProject: W.UpdateWorkProject;
  deleteProject: W.DeleteWorkProject;
  assignees: W.ListAssignees;
  listTasks: W.ListWorkTasks;
  createTask: W.CreateWorkTask;
  updateTask: W.UpdateWorkTask;
  moveTask: W.MoveWorkTask;
  deleteTask: W.DeleteWorkTask;
}

type Id = Request<{ id: string }>;

/** Thin HTTP adapter for the Project workspace. Errors go to errorHandler. */
export class WorkController {
  constructor(private readonly uc: UseCases) {}

  listProjects = async (_req: Request, res: Response) => {
    res.json({ projects: await this.uc.listProjects.execute() });
  };
  getProject = async (req: Id, res: Response) => {
    res.json({ project: await this.uc.getProject.execute(req.params.id) });
  };
  createProject = async (req: Request, res: Response) => {
    res.status(201).json({ project: await this.uc.createProject.execute(req.body ?? {}) });
  };
  updateProject = async (req: Id, res: Response) => {
    res.json({ project: await this.uc.updateProject.execute(req.params.id, req.body ?? {}) });
  };
  deleteProject = async (req: Id, res: Response) => {
    await this.uc.deleteProject.execute(req.params.id);
    res.status(204).end();
  };
  assignees = async (_req: Request, res: Response) => {
    res.json({ people: await this.uc.assignees.execute() });
  };

  listTasks = async (req: Request, res: Response) => {
    res.json({ tasks: await this.uc.listTasks.execute(req.query, req.user?.id) });
  };
  createTask = async (req: Id, res: Response) => {
    res.status(201).json({ task: await this.uc.createTask.execute(req.params.id, req.body ?? {}, req.user?.id ?? null) });
  };
  updateTask = async (req: Id, res: Response) => {
    res.json({ task: await this.uc.updateTask.execute(req.params.id, req.body ?? {}, req.user?.id ?? null) });
  };
  moveTask = async (req: Id, res: Response) => {
    res.json({ task: await this.uc.moveTask.execute(req.params.id, req.body?.status, req.body?.index) });
  };
  deleteTask = async (req: Id, res: Response) => {
    await this.uc.deleteTask.execute(req.params.id);
    res.status(204).end();
  };
}
