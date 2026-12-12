import type { UserRole } from "./User";

/** Admin areas — rows of the "Roles & permissions" table in Figma (Admin · Team & Roles). */
export const AREAS = [
  "dashboard",
  "leads",
  "work",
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
  work: { owner: M, admin: M, editor: M, viewer: V },
  fastworkOrders: { owner: M, admin: M, viewer: V },
  projects: { owner: M, admin: M, editor: M, viewer: V },
  services: { owner: M, admin: M, viewer: V },
  blog: { owner: M, admin: M, editor: M, viewer: V },
  testimonialsFaq: { owner: M, admin: M, editor: M, viewer: V },
  media: { owner: M, admin: M, editor: M, viewer: V },
  team: { owner: M, admin: V },
  settings: { owner: M },
};

/** Who is asking: a role, plus the optional per-member scope (see SCOPABLE_ROLE). */
export interface Subject {
  role: UserRole;
  scope?: readonly Area[] | null;
}

/**
 * Per-member scope (Figma: invite modal "Editor can access"). Only editors can be narrowed, only on these
 * content areas. A scope can take access away from the role's default — it never adds any. `null` = role default.
 */
export const SCOPABLE_ROLE: UserRole = "editor";
export const SCOPABLE_AREAS = ["projects", "blog", "testimonialsFaq", "media"] as const satisfies readonly Area[];

export const isArea = (v: unknown): v is Area => typeof v === "string" && (AREAS as readonly string[]).includes(v);
export const isScopableArea = (v: unknown): v is (typeof SCOPABLE_AREAS)[number] =>
  typeof v === "string" && (SCOPABLE_AREAS as readonly string[]).includes(v);

function granted(subject: Subject, area: Area): Access | undefined {
  const access = MATRIX[area][subject.role];
  if (!access) return undefined;
  const scope = subject.role === SCOPABLE_ROLE ? subject.scope : null;
  if (scope && isScopableArea(area) && !scope.includes(area)) return undefined;
  return access;
}

export function can(subject: Subject, area: Area, access: Access): boolean {
  const have = granted(subject, area);
  if (!have) return false;
  return access === "view" || have === "manage";
}

/** Whole matrix for one member — sent to the frontend to hide what the user can't use. */
export function permissionsFor(subject: Subject): Partial<Record<Area, Access>> {
  const out: Partial<Record<Area, Access>> = {};
  for (const area of AREAS) {
    const have = granted(subject, area);
    if (have) out[area] = have;
  }
  return out;
}

/** The role defaults as a table — Figma "Roles & permissions" (read-only; edit MATRIX above). */
export function rolesMatrix(roles: readonly UserRole[]) {
  return AREAS.map((area) => ({
    area,
    access: Object.fromEntries(roles.map((role) => [role, MATRIX[area][role] ?? null])) as Record<UserRole, Access | null>,
  }));
}
