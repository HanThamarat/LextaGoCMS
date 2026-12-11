import type { Project } from "../../domain/project/Project";
import type { ProjectRepository } from "../../domain/project/ProjectRepository";
import { ValidationError } from "../../domain/shared/DomainError";

/** Drag handle in the admin table. Takes every project id in the new order. */
export class ReorderProjects {
  constructor(private readonly projects: ProjectRepository) {}

  async execute(ids: unknown): Promise<Project[]> {
    const all = await this.projects.findMany();
    const known = new Set(all.map((p) => p.id));
    const valid =
      Array.isArray(ids) &&
      ids.length === known.size &&
      new Set(ids).size === ids.length &&
      ids.every((id) => typeof id === "string" && known.has(id));
    if (!valid) {
      throw new ValidationError("Send every project id exactly once.", "order_mismatch");
    }
    await this.projects.reorder(ids as string[]);
    return this.projects.findMany();
  }
}
