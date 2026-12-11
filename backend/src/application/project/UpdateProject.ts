import type { Project, ProjectChanges } from "../../domain/project/Project";
import type { ProjectRepository } from "../../domain/project/ProjectRepository";
import { ConflictError, NotFoundError } from "../../domain/shared/DomainError";
import { parseProjectInput, type ProjectInput } from "./projectInput";

/** Edit drawer "Save draft" / "Publish", and the table's Featured toggle. Partial update. */
export class UpdateProject {
  constructor(private readonly projects: ProjectRepository) {}

  async execute(id: string, input: ProjectInput): Promise<Project> {
    const current = await this.projects.findById(id);
    if (!current) throw new NotFoundError("Project not found.", "project_not_found");

    const changes: ProjectChanges = parseProjectInput(input, current);
    if (changes.slug && changes.slug !== current.slug) {
      const other = await this.projects.findBySlug(changes.slug);
      if (other && other.id !== id) {
        throw new ConflictError("This slug is already used by another project.", "slug_taken");
      }
    }
    if (changes.status === "published" && !current.publishedAt) changes.publishedAt = new Date();

    const updated = await this.projects.update(id, changes);
    if (!updated) throw new NotFoundError("Project not found.", "project_not_found");
    return updated;
  }
}
