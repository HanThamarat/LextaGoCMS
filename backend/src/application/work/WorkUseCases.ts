import { ConflictError, NotFoundError, ValidationError } from "../../domain/shared/DomainError";
import type { UserRepository } from "../../domain/user/UserRepository";
import {
  isDay,
  isTaskStatus,
  type WorkProject,
  type WorkProjectSummary,
  type WorkTask,
} from "../../domain/work/Work";
import type { WorkRepository } from "../../domain/work/WorkRepository";
import type { Notifier } from "../notification/Notifier";
import { newProjectDefaults, parseProjectFields, parseTaskFields } from "./workInput";

const projectNotFound = () => new NotFoundError("Project not found.", "work_project_not_found");
const taskNotFound = () => new NotFoundError("Task not found.", "work_task_not_found");

/** Everyone with work access sees every project (internal studio tool) — no per-project membership in v1. */
export class ListWorkProjects {
  constructor(private readonly work: WorkRepository) {}
  execute(): Promise<WorkProjectSummary[]> {
    return this.work.listProjects();
  }
}

export class GetWorkProject {
  constructor(private readonly work: WorkRepository) {}
  async execute(id: string): Promise<WorkProject> {
    const project = await this.work.findProject(id);
    if (!project) throw projectNotFound();
    return project;
  }
}

/** Active, non-disabled members that can be picked as lead / assignee. */
export class ListAssignees {
  constructor(private readonly users: UserRepository) {}
  async execute(): Promise<Array<{ id: string; name: string }>> {
    const members = await this.users.list({ status: "active" });
    return members.map((u) => ({ id: u.id, name: u.name }));
  }
}

async function assertPerson(users: UserRepository, id: string | null | undefined) {
  if (!id) return;
  const user = await users.findById(id);
  if (!user || user.status !== "active") throw new ValidationError("Unknown person.", "work_invalid_person");
}

export class CreateWorkProject {
  constructor(
    private readonly work: WorkRepository,
    private readonly users: UserRepository,
  ) {}
  async execute(input: Record<string, unknown>): Promise<WorkProject> {
    const f = parseProjectFields(input, false);
    if (await this.work.findProjectByKey(f.key!)) throw new ConflictError("This key is already used.", "work_key_taken");
    await assertPerson(this.users, f.leadId);
    return this.work.createProject(newProjectDefaults(f));
  }
}

export class UpdateWorkProject {
  constructor(
    private readonly work: WorkRepository,
    private readonly users: UserRepository,
  ) {}
  async execute(id: string, input: Record<string, unknown>): Promise<WorkProject> {
    const patch = parseProjectFields(input, true);
    delete patch.key; // immutable — task numbers are built on it
    const current = await this.work.findProject(id);
    if (!current) throw projectNotFound();
    const start = "startDate" in patch ? patch.startDate : current.startDate;
    const due = "dueDate" in patch ? patch.dueDate : current.dueDate;
    if (start && due && due < start) throw new ValidationError("The due date can't be before the start date.", "work_dates_order");
    await assertPerson(this.users, patch.leadId);
    const updated = await this.work.updateProject(id, patch);
    if (!updated) throw projectNotFound();
    return updated;
  }
}

export class DeleteWorkProject {
  constructor(private readonly work: WorkRepository) {}
  async execute(id: string): Promise<void> {
    if (!(await this.work.deleteProject(id))) throw projectNotFound();
  }
}

export class ListWorkTasks {
  constructor(private readonly work: WorkRepository) {}
  /** Board: `projectId`. Calendar: `from` + `to` (days) with or without a project. */
  async execute(query: { projectId?: unknown; from?: unknown; to?: unknown; mine?: unknown }, userId?: string): Promise<WorkTask[]> {
    const projectId = typeof query.projectId === "string" && query.projectId ? query.projectId : undefined;
    if (projectId && !(await this.work.findProject(projectId))) throw projectNotFound();
    const range = query.from !== undefined || query.to !== undefined;
    if (range && !(isDay(query.from) && isDay(query.to) && query.from <= query.to)) {
      throw new ValidationError("Please enter a valid date range.", "work_invalid_range");
    }
    return this.work.listTasks({
      projectId,
      assigneeId: query.mine === "1" || query.mine === "true" ? userId : undefined,
      ...(range ? { from: query.from as string, to: query.to as string } : {}),
    });
  }
}

/** Emails the task's assignee (fire-and-forget; looks up who/what but never fails the request). */
async function notifyAssignee(work: WorkRepository, users: UserRepository, notifier: Notifier, task: WorkTask, actorId: string | null) {
  if (!task.assigneeId) return;
  try {
    const [assignee, project, actor] = await Promise.all([
      users.findById(task.assigneeId),
      work.findProject(task.projectId),
      actorId ? users.findById(actorId) : null,
    ]);
    if (assignee && project) notifier.taskAssigned(task, project, assignee, actor);
  } catch (error) {
    console.error("[mail] task assigned lookup failed:", error instanceof Error ? error.message : error);
  }
}

export class CreateWorkTask {
  constructor(
    private readonly work: WorkRepository,
    private readonly users: UserRepository,
    private readonly notifier: Notifier,
  ) {}
  async execute(projectId: string, input: Record<string, unknown>, userId: string | null): Promise<WorkTask> {
    const f = parseTaskFields(input, false);
    if (input.status !== undefined && !isTaskStatus(input.status)) throw new ValidationError("Unknown column.", "work_invalid_status");
    await assertPerson(this.users, f.assigneeId);
    const task = await this.work.createTask(projectId, { ...f, title: f.title!, status: input.status as never }, userId);
    if (!task) throw projectNotFound();
    await notifyAssignee(this.work, this.users, this.notifier, task, userId);
    return task;
  }
}

export class UpdateWorkTask {
  constructor(
    private readonly work: WorkRepository,
    private readonly users: UserRepository,
    private readonly notifier: Notifier,
  ) {}
  async execute(id: string, input: Record<string, unknown>, actorId: string | null = null): Promise<WorkTask> {
    const patch = parseTaskFields(input, true);
    const current = await this.work.findTask(id);
    if (!current) throw taskNotFound();
    const start = "startDate" in patch ? patch.startDate : current.startDate;
    const due = "dueDate" in patch ? patch.dueDate : current.dueDate;
    if (start && due && due < start) throw new ValidationError("The due date can't be before the start date.", "work_dates_order");
    await assertPerson(this.users, patch.assigneeId);
    const updated = await this.work.updateTask(id, patch);
    if (!updated) throw taskNotFound();
    // Only a real hand-over mails anyone — date/title edits and calendar drags leave the assignee as is.
    if ("assigneeId" in patch && updated.assigneeId && updated.assigneeId !== current.assigneeId) {
      await notifyAssignee(this.work, this.users, this.notifier, updated, actorId);
    }
    return updated;
  }
}

/** Drag a card to a column; `index` = drop position inside it (default: top). */
export class MoveWorkTask {
  constructor(private readonly work: WorkRepository) {}
  async execute(id: string, status: unknown, index?: unknown): Promise<WorkTask> {
    if (!isTaskStatus(status)) throw new ValidationError("Unknown column.", "work_invalid_status");
    if (index !== undefined && !(typeof index === "number" && Number.isInteger(index) && index >= 0)) {
      throw new ValidationError("Position must be a whole number ≥ 0.", "invalid_position");
    }
    const task = await this.work.findTask(id);
    if (!task) throw taskNotFound();
    const ids = (await this.work.findTaskIdsByStatus(task.projectId, status)).filter((x) => x !== id);
    ids.splice(Math.min((index as number | undefined) ?? 0, ids.length), 0, id);
    await this.work.placeInStatus(status, ids);
    const moved = await this.work.findTask(id);
    if (!moved) throw taskNotFound();
    return moved;
  }
}

export class DeleteWorkTask {
  constructor(private readonly work: WorkRepository) {}
  async execute(id: string): Promise<void> {
    if (!(await this.work.deleteTask(id))) throw taskNotFound();
  }
}
