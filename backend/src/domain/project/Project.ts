import type { Localized } from "../shared/Localized";

/** Project — a portfolio case shown in "Let the work speak" (Admin · Projects CMS). Pure domain. */
export const PROJECT_STATUSES = ["draft", "published"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

/** Fallback cover colour when no image is uploaded (homepage mock cover). */
export const PROJECT_ACCENTS = ["indigo", "coral", "mint", "lime"] as const;
export type ProjectAccent = (typeof PROJECT_ACCENTS)[number];

export const PROJECT_LIMITS = {
  title: 120,
  subtitle: 160,
  category: 60,
  summary: 200,
  slug: 80,
  link: 500,
  tag: 32,
  tags: 12,
  /** Cover: PNG / JPG, 1600×1000 recommended, max 5 MB (Figma "Edit project" drawer). */
  coverBytes: 5 * 1024 * 1024,
} as const;

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface Project {
  id: string;
  slug: string;
  /** Brand / product name — the same in every locale. */
  title: string;
  subtitle: Localized;
  category: Localized;
  /** Short feature list shown after the category on the homepage ("Reservations, menu, chatbot"). */
  summary: Localized;
  tags: string[];
  link: string | null;
  coverUrl: string | null;
  accent: ProjectAccent;
  status: ProjectStatus;
  /** Shown on the homepage when also published. */
  featured: boolean;
  sortOrder: number;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type ProjectContent = Pick<
  Project,
  "slug" | "title" | "subtitle" | "category" | "summary" | "tags" | "link" | "accent" | "status" | "featured"
>;

export type NewProject = ProjectContent & Pick<Project, "sortOrder" | "publishedAt">;
export type ProjectChanges = Partial<ProjectContent & Pick<Project, "coverUrl" | "publishedAt">>;

export const isProjectStatus = (v: unknown): v is ProjectStatus =>
  typeof v === "string" && (PROJECT_STATUSES as readonly string[]).includes(v);

export const isProjectAccent = (v: unknown): v is ProjectAccent =>
  typeof v === "string" && (PROJECT_ACCENTS as readonly string[]).includes(v);

/** "Lae Lay Grill!" → "lae-lay-grill" (non-Latin characters are dropped). */
export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, PROJECT_LIMITS.slug)
    .replace(/-+$/g, "");
}
