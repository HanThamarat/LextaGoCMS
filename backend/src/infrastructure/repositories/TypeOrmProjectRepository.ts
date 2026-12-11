import type { DataSource, FindOptionsWhere, Repository } from "typeorm";
import type { NewProject, Project, ProjectChanges } from "../../domain/project/Project";
import type { ProjectFilter, ProjectRepository } from "../../domain/project/ProjectRepository";
import { ProjectSchema } from "../database/schemas/ProjectSchema";

export class TypeOrmProjectRepository implements ProjectRepository {
  private readonly repo: Repository<Project>;

  constructor(private readonly dataSource: DataSource) {
    this.repo = dataSource.getRepository(ProjectSchema);
  }

  create(data: NewProject): Promise<Project> {
    return this.repo.save(this.repo.create(data));
  }

  findById(id: string): Promise<Project | null> {
    return this.repo.findOneBy({ id });
  }

  findBySlug(slug: string): Promise<Project | null> {
    return this.repo.findOneBy({ slug });
  }

  findMany(filter: ProjectFilter = {}): Promise<Project[]> {
    // TypeORM 1.x rejects `undefined` in where — add only the filters that are set
    const where: FindOptionsWhere<Project> = {};
    if (filter.status) where.status = filter.status;
    if (filter.featured !== undefined) where.featured = filter.featured;
    return this.repo.find({ where, order: { sortOrder: "ASC", createdAt: "ASC" } });
  }

  async update(id: string, changes: ProjectChanges): Promise<Project | null> {
    if (Object.keys(changes).length > 0) {
      const { affected } = await this.repo.update({ id }, changes);
      if (!affected) return null;
    }
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const { affected } = await this.repo.delete({ id });
    return Boolean(affected);
  }

  async maxSortOrder(): Promise<number> {
    const row = await this.repo
      .createQueryBuilder("p")
      .select("COALESCE(MAX(p.sort_order), -1)", "max")
      .getRawOne<{ max: number | string }>();
    return Number(row?.max ?? -1);
  }

  async reorder(ids: string[]): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      for (const [index, id] of ids.entries()) {
        await manager.update(ProjectSchema, { id }, { sortOrder: index });
      }
    });
  }
}
