/** Mirrors backend domain/project/Project.ts. */
export const PROJECT_STATUSES = ["draft", "published"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_ACCENTS = ["indigo", "coral", "mint", "lime"] as const;
export type ProjectAccent = (typeof PROJECT_ACCENTS)[number];

/** `{ en, th, ru }` — `en` is required; empty locales fall back to `en`. */
export interface Localized {
  en: string;
  th: string;
  ru: string;
}

/** Same as backend PROJECT_LIMITS — keep in sync. */
export const PROJECT_LIMITS = {
  title: 120,
  subtitle: 160,
  category: 60,
  summary: 200,
  slug: 80,
  link: 500,
  tag: 32,
  tags: 12,
  coverBytes: 5 * 1024 * 1024,
} as const;

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: Localized;
  category: Localized;
  summary: Localized;
  tags: string[];
  link: string | null;
  coverUrl: string | null;
  accent: ProjectAccent;
  status: ProjectStatus;
  featured: boolean;
  sortOrder: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ProjectInput = {
  title: string;
  slug: string;
  subtitle: Localized;
  category: Localized;
  summary: Localized;
  tags: string[];
  link: string;
  accent: ProjectAccent;
  status: ProjectStatus;
  featured: boolean;
};
