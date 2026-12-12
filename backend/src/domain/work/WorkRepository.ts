import type {
  NewWorkProject,
  NewWorkTask,
  TaskStatus,
  WorkProject,
  WorkProjectPatch,
  WorkProjectSummary,
  WorkTask,
  WorkTaskPatch,
} from "./Work";

export interface TaskFilter {
  projectId?: string;
  assigneeId?: string;
  /** Tasks whose start..due span touches [from, to] (days, inclusive). */
  from?: string;
  to?: string;
}

/** Port — implemented in infrastructure (TypeORM). */
export interface WorkRepository {
  listProjects(): Promise<WorkProjectSummary[]>;
  findProject(id: string): Promise<WorkProject | null>;
  findProjectByKey(key: string): Promise<WorkProject | null>;
  createProject(data: NewWorkProject): Promise<WorkProject>;
  updateProject(id: string, patch: WorkProjectPatch): Promise<WorkProject | null>;
  deleteProject(id: string): Promise<boolean>;

  listTasks(filter?: TaskFilter): Promise<WorkTask[]>;
  findTask(id: string): Promise<WorkTask | null>;
  /** Issues the next task number atomically and puts the task at the bottom of its column. */
  createTask(projectId: string, data: NewWorkTask, createdById: string | null): Promise<WorkTask | null>;
  updateTask(id: string, patch: WorkTaskPatch): Promise<WorkTask | null>;
  deleteTask(id: string): Promise<boolean>;
  /** Ids of one column of a project, in board order. */
  findTaskIdsByStatus(projectId: string, status: TaskStatus): Promise<string[]>;
  /** Put `ids` (board order) in `status`, positions 0..n-1 — one transaction. */
  placeInStatus(status: TaskStatus, ids: string[]): Promise<void>;
}
