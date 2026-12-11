import type { Project } from "../../domain/project/Project";
import type { ProjectRepository } from "../../domain/project/ProjectRepository";
import { NotFoundError } from "../../domain/shared/DomainError";

export class GetProject {
  constructor(private readonly projects: ProjectRepository) {}

  async execute(id: string): Promise<Project> {
    const project = await this.projects.findById(id);
    if (!project) throw new NotFoundError("Project not found.", "project_not_found");
    return project;
  }
}
