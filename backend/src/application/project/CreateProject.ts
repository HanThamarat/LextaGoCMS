import type { Project, ProjectContent } from "../../domain/project/Project";
import type { ProjectRepository } from "../../domain/project/ProjectRepository";
import { ConflictError } from "../../domain/shared/DomainError";
import { parseProjectInput, type ProjectInput } from "./projectInput";

/** "New project" — added at the end of the list. */
export class CreateProject {
  constructor(private readonly projects: ProjectRepository) {}

  async execute(input: ProjectInput): Promise<Project> {
    const data = parseProjectInput(input) as ProjectContent;
    if (await this.projects.findBySlug(data.slug)) {
      throw new ConflictError("This slug is already used by another project.", "slug_taken");
    }
    return this.projects.create({
      ...data,
      sortOrder: (await this.projects.maxSortOrder()) + 1,
      publishedAt: data.status === "published" ? new Date() : null,
    });
  }
}
