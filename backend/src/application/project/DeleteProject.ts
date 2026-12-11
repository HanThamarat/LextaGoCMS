import type { ProjectRepository } from "../../domain/project/ProjectRepository";
import { NotFoundError } from "../../domain/shared/DomainError";
import type { FileStorage } from "../../domain/shared/FileStorage";

export class DeleteProject {
  constructor(
    private readonly projects: ProjectRepository,
    private readonly storage: FileStorage,
  ) {}

  async execute(id: string): Promise<void> {
    const project = await this.projects.findById(id);
    if (!project || !(await this.projects.delete(id))) {
      throw new NotFoundError("Project not found.", "project_not_found");
    }
    if (project.coverUrl) await this.storage.remove(project.coverUrl);
  }
}
