import type { Access, Area, PublicUser, UserRole } from "../auth/types";

/** Mirrors backend domain/user (User.ts, permissions.ts) + domain/team. */
export type AssignableRole = Exclude<UserRole, "owner">;
export const ASSIGNABLE_ROLES: readonly AssignableRole[] = ["admin", "editor", "viewer"];

/** The one role whose access can be narrowed, and the areas it can be narrowed to. */
export const SCOPABLE_ROLE: UserRole = "editor";
export const SCOPABLE_AREAS = ["projects", "blog", "testimonialsFaq", "media"] as const satisfies readonly Area[];
export type ScopableArea = (typeof SCOPABLE_AREAS)[number];

export interface Member extends PublicUser {
  permissions: Partial<Record<Area, Access>>;
}

export interface Seats {
  /** Active members. */
  used: number;
  /** Valid, unaccepted invites — they hold a seat too. */
  pending: number;
  max: number;
}

export interface MemberList {
  members: Member[];
  seats: Seats;
}

export interface Invite {
  id: string;
  email: string;
  role: AssignableRole;
  scope: Area[] | null;
  invitedByName: string;
  expiresAt: string;
  createdAt: string;
  status: "pending" | "expired";
}

export interface InviteInput {
  email: string;
  role: AssignableRole;
  /** Editors only. null = the role's default. */
  scope: ScopableArea[] | null;
  locale: string;
}

export interface MemberChanges {
  role?: AssignableRole;
  scope?: ScopableArea[] | null;
  status?: "active" | "disabled";
}

export interface RolesMatrix {
  roles: Array<{ role: UserRole; assignable: boolean }>;
  areas: Array<{ area: Area; access: Record<UserRole, Access | null> }>;
  scope: { role: UserRole; areas: ScopableArea[] };
}

export type TeamAction =
  | "member.invited"
  | "member.joined"
  | "member.role_changed"
  | "member.scope_changed"
  | "member.disabled"
  | "member.enabled"
  | "member.removed"
  | "invite.resent"
  | "invite.revoked";

export interface TeamActivity {
  id: string;
  actorId: string | null;
  actorName: string;
  action: TeamAction;
  targetEmail: string | null;
  targetName: string | null;
  meta: Record<string, unknown> | null;
  createdAt: string;
}

export interface ActivityPage {
  items: TeamActivity[];
  total: number;
}
