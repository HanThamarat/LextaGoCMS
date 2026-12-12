import type { PostProjectRef } from "../../domain/post/Post";
import type { ProjectRepository } from "../../domain/project/ProjectRepository";
import { ValidationError } from "../../domain/shared/DomainError";

/** The project a post links to — resolved here so the Post domain stays free of the Project module. */
export class PostProjects {
  constructor(private readonly projects: ProjectRepository) {}

  /** Every project by id (the list shows many posts at once). */
  async byId(): Promise<Map<string, PostProjectRef>> {
    const all = await this.projects.findMany();
    return new Map(all.map((p) => [p.id, { id: p.id, title: p.title, slug: p.slug }]));
  }

  async ref(id: string | null): Promise<PostProjectRef | null> {
    if (!id) return null;
    const p = await this.projects.findById(id);
    return p ? { id: p.id, title: p.title, slug: p.slug } : null;
  }

  /** `invalid_project` when the id doesn't exist (null = no link, always fine). */
  async ensureExists(id: string | null | undefined): Promise<void> {
    if (id && !(await this.projects.findById(id))) throw new ValidationError("This project doesn't exist.", "invalid_project");
  }
}
