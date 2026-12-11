import { PROJECT_LIMITS, type Project } from "../../domain/project/Project";
import type { ProjectRepository } from "../../domain/project/ProjectRepository";
import { NotFoundError, ValidationError } from "../../domain/shared/DomainError";
import type { FileStorage } from "../../domain/shared/FileStorage";
import { imageExtension } from "../shared/validate";

export interface UploadedFile {
  data: Uint8Array;
}

/** "Replace cover" — PNG / JPG up to 5 MB. The old file is deleted. */
export class UploadProjectCover {
  constructor(
    private readonly projects: ProjectRepository,
    private readonly storage: FileStorage,
  ) {}

  async execute(id: string, file: UploadedFile | undefined): Promise<Project> {
    if (!file || file.data.length === 0) throw new ValidationError("Choose an image.", "file_required");
    if (file.data.length > PROJECT_LIMITS.coverBytes) {
      throw new ValidationError("The image is larger than 5 MB.", "file_too_large");
    }
    const ext = imageExtension(file.data);
    if (!ext) throw new ValidationError("Use a PNG or JPG image.", "invalid_file_type");

    const project = await this.projects.findById(id);
    if (!project) throw new NotFoundError("Project not found.", "project_not_found");

    const url = await this.storage.save("projects", file.data, ext);
    const updated = await this.projects.update(id, { coverUrl: url });
    if (project.coverUrl) await this.storage.remove(project.coverUrl);
    return updated!;
  }
}

/** Remove the cover — the homepage falls back to the accent mock cover. */
export class RemoveProjectCover {
  constructor(
    private readonly projects: ProjectRepository,
    private readonly storage: FileStorage,
  ) {}

  async execute(id: string): Promise<Project> {
    const project = await this.projects.findById(id);
    if (!project) throw new NotFoundError("Project not found.", "project_not_found");
    if (!project.coverUrl) return project;
    const updated = await this.projects.update(id, { coverUrl: null });
    await this.storage.remove(project.coverUrl);
    return updated!;
  }
}
