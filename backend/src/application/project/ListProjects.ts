import { isProjectStatus, type Project } from "../../domain/project/Project";
import type { ProjectFilter, ProjectRepository } from "../../domain/project/ProjectRepository";

/** Admin table (tabs All / Published / Draft). */
export class ListProjects {
  constructor(private readonly projects: ProjectRepository) {}

  execute(query: { status?: unknown } = {}): Promise<Project[]> {
    const filter: ProjectFilter = {};
    if (isProjectStatus(query.status)) filter.status = query.status;
    return this.projects.findMany(filter);
  }
}
