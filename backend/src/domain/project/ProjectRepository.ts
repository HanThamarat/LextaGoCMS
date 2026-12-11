import type { NewProject, Project, ProjectChanges, ProjectStatus } from "./Project";

export interface ProjectFilter {
  status?: ProjectStatus;
  featured?: boolean;
}

/** Port — implemented in infrastructure (TypeORM). */
export interface ProjectRepository {
  create(data: NewProject): Promise<Project>;
  findById(id: string): Promise<Project | null>;
  findBySlug(slug: string): Promise<Project | null>;
  /** Ordered by `sortOrder`. */
  findMany(filter?: ProjectFilter): Promise<Project[]>;
  update(id: string, changes: ProjectChanges): Promise<Project | null>;
  delete(id: string): Promise<boolean>;
  maxSortOrder(): Promise<number>;
  /** Sets `sortOrder` to each id's index, in one transaction. */
  reorder(ids: string[]): Promise<void>;
}
