import { EntitySchema } from "typeorm";
import { PROJECT_ACCENTS, PROJECT_LIMITS, PROJECT_STATUSES, type Project } from "../../../domain/project/Project";

/** Persistence mapping for the domain Project. Localized fields are jsonb `{ en, th, ru }`. */
export const ProjectSchema = new EntitySchema<Project>({
  name: "Project",
  tableName: "projects",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    slug: { type: "varchar", length: PROJECT_LIMITS.slug, unique: true },
    title: { type: "varchar", length: PROJECT_LIMITS.title },
    subtitle: { type: "jsonb" },
    category: { type: "jsonb" },
    summary: { type: "jsonb" },
    tags: { type: "text", array: true, default: () => "'{}'" },
    link: { type: "varchar", length: PROJECT_LIMITS.link, nullable: true },
    coverUrl: { name: "cover_url", type: "varchar", length: 300, nullable: true },
    accent: { type: "enum", enum: PROJECT_ACCENTS, enumName: "project_accent", default: "indigo" },
    status: { type: "enum", enum: PROJECT_STATUSES, enumName: "project_status", default: "draft" },
    featured: { type: "boolean", default: false },
    sortOrder: { name: "sort_order", type: "integer", default: 0 },
    publishedAt: { name: "published_at", type: "timestamptz", nullable: true },
    createdAt: { name: "created_at", type: "timestamptz", createDate: true },
    updatedAt: { name: "updated_at", type: "timestamptz", updateDate: true },
  },
  indices: [{ name: "IDX_projects_sort_order", columns: ["sortOrder"] }],
});
