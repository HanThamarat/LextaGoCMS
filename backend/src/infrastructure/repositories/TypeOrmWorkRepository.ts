import type { DataSource, FindOptionsWhere, Repository } from "typeorm";
import type {
  NewWorkProject,
  NewWorkTask,
  TaskStatus,
  WorkProject,
  WorkProjectPatch,
  WorkProjectSummary,
  WorkTask,
  WorkTaskPatch,
} from "../../domain/work/Work";
import type { TaskFilter, WorkRepository } from "../../domain/work/WorkRepository";
import { WorkProjectSchema, WorkTaskSchema } from "../database/schemas/WorkSchema";

export class TypeOrmWorkRepository implements WorkRepository {
  private readonly projects: Repository<WorkProject>;
  private readonly tasks: Repository<WorkTask>;

  constructor(private readonly dataSource: DataSource) {
    this.projects = dataSource.getRepository(WorkProjectSchema);
    this.tasks = dataSource.getRepository(WorkTaskSchema);
  }

  async listProjects(): Promise<WorkProjectSummary[]> {
    const projects = await this.projects.find({ order: { createdAt: "DESC" } });
    const rows: Array<{ project_id: string; total: number; done: number }> = await this.tasks.query(
      `SELECT project_id, COUNT(*)::int AS total, COUNT(*) FILTER (WHERE status = 'done')::int AS done
         FROM work_tasks GROUP BY project_id`,
    );
    const counts = new Map(rows.map((r) => [r.project_id, r]));
    return projects.map((p) => ({ ...p, taskCount: counts.get(p.id)?.total ?? 0, doneCount: counts.get(p.id)?.done ?? 0 }));
  }

  findProject(id: string): Promise<WorkProject | null> {
    return this.projects.findOneBy({ id });
  }

  findProjectByKey(key: string): Promise<WorkProject | null> {
    return this.projects.findOneBy({ key });
  }

  createProject(data: NewWorkProject): Promise<WorkProject> {
    return this.projects.save(this.projects.create(data));
  }

  async updateProject(id: string, patch: WorkProjectPatch): Promise<WorkProject | null> {
    if (Object.keys(patch).length) {
      const { affected } = await this.projects.update({ id }, patch);
      if (!affected) return null;
    }
    return this.findProject(id);
  }

  async deleteProject(id: string): Promise<boolean> {
    const { affected } = await this.projects.delete({ id });
    return !!affected;
  }

  listTasks(filter: TaskFilter = {}): Promise<WorkTask[]> {
    const qb = this.tasks.createQueryBuilder("t").orderBy("t.position", "ASC").addOrderBy("t.number", "ASC");
    if (filter.projectId) qb.andWhere("t.project_id = :projectId", { projectId: filter.projectId });
    if (filter.assigneeId) qb.andWhere("t.assignee_id = :assigneeId", { assigneeId: filter.assigneeId });
    if (filter.from && filter.to) {
      // a task is on the calendar between its start (or due) day and its due (or start) day
      qb.andWhere("COALESCE(t.start_date, t.due_date) <= :to AND COALESCE(t.due_date, t.start_date) >= :from", {
        from: filter.from,
        to: filter.to,
      });
    }
    return qb.getMany();
  }

  findTask(id: string): Promise<WorkTask | null> {
    return this.tasks.findOneBy({ id });
  }

  createTask(projectId: string, data: NewWorkTask, createdById: string | null): Promise<WorkTask | null> {
    return this.dataSource.transaction(async (m) => {
      // Row-level lock on the project serialises number + position allocation
      const rows: Array<{ task_seq: number }> = await m.query(
        `UPDATE work_projects SET task_seq = task_seq + 1 WHERE id = $1 RETURNING task_seq`,
        [projectId],
      );
      // TypeORM's raw UPDATE ... RETURNING comes back as [rows, affected]
      const first = Array.isArray(rows[0]) ? (rows[0] as unknown as Array<{ task_seq: number }>)[0] : rows[0];
      if (!first) return null;
      const status = data.status ?? "todo";
      const repo = m.getRepository(WorkTaskSchema);
      const last = await repo.maximum("position", { projectId, status });
      return repo.save(
        repo.create({ ...data, projectId, status, number: first.task_seq, position: (last ?? -1) + 1, createdById }),
      );
    });
  }

  async updateTask(id: string, patch: WorkTaskPatch): Promise<WorkTask | null> {
    if (Object.keys(patch).length) {
      const { affected } = await this.tasks.update({ id }, patch);
      if (!affected) return null;
    }
    return this.findTask(id);
  }

  async deleteTask(id: string): Promise<boolean> {
    const { affected } = await this.tasks.delete({ id });
    return !!affected;
  }

  async findTaskIdsByStatus(projectId: string, status: TaskStatus): Promise<string[]> {
    const where: FindOptionsWhere<WorkTask> = { projectId, status };
    const rows = await this.tasks.find({ select: { id: true }, where, order: { position: "ASC", number: "ASC" } });
    return rows.map((r) => r.id);
  }

  async placeInStatus(status: TaskStatus, ids: string[]): Promise<void> {
    await this.dataSource.transaction(async (m) => {
      const repo = m.getRepository(WorkTaskSchema);
      for (const [position, id] of ids.entries()) await repo.update({ id }, { status, position });
    });
  }
}
