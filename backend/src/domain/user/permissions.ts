import type { UserRole } from "./User";

/** Admin areas — rows of the "Roles & permissions" table in Figma (Admin · Team & Roles). */
export const AREAS = [
  "dashboard",
  "leads",
  "fastworkOrders",
  "projects",
  "services",
  "blog",
  "testimonialsFaq",
  "media",
  "team",
  "settings",
] as const;
export type Area = (typeof AREAS)[number];

/** "view" = read only, "manage" = full access. Manage implies view. */
export type Access = "view" | "manage";

const M = "manage" as const;
const V = "view" as const;

const MATRIX: Record<Area, Partial<Record<UserRole, Access>>> = {
  dashboard: { owner: M, admin: M, editor: V, viewer: V },
  leads: { owner: M, admin: M, viewer: V },
  fastworkOrders: { owner: M, admin: M, viewer: V },
  projects: { owner: M, admin: M, editor: M, viewer: V },
  services: { owner: M, admin: M, viewer: V },
  blog: { owner: M, admin: M, editor: M, viewer: V },
  testimonialsFaq: { owner: M, admin: M, editor: M, viewer: V },
  media: { owner: M, admin: M, editor: M, viewer: V },
  team: { owner: M, admin: V },
  settings: { owner: M },
};

export function can(role: UserRole, area: Area, access: Access): boolean {
  const granted = MATRIX[area][role];
  if (!granted) return false;
  return access === "view" || granted === "manage";
}

/** Whole matrix for one role — sent to the frontend to hide what the user can't use. */
export function permissionsFor(role: UserRole): Partial<Record<Area, Access>> {
  const out: Partial<Record<Area, Access>> = {};
  for (const area of AREAS) {
    const granted = MATRIX[area][role];
    if (granted) out[area] = granted;
  }
  return out;
}
