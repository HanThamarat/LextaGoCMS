/** Mirrors backend domain/user (User.ts + permissions.ts). */
export type UserRole = "owner" | "admin" | "editor" | "viewer";

export type Area =
  | "dashboard"
  | "leads"
  | "work"
  | "fastworkOrders"
  | "projects"
  | "services"
  | "blog"
  | "testimonialsFaq"
  | "media"
  | "team"
  | "settings";

export type Access = "view" | "manage";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** Editors only: narrower content access (null = the role's default). */
  scope: Area[] | null;
  status: "active" | "disabled";
  lastLoginAt: string | null;
  lastSeenAt: string | null;
  createdAt: string;
}

/** Response of POST /api/auth/login and GET /api/auth/me. */
export interface Session {
  user: PublicUser;
  permissions: Partial<Record<Area, Access>>;
}

export interface LoginRequest {
  email: string;
  password: string;
  remember: boolean;
}

/** Response of GET /api/auth/invite. */
export interface InviteInfo {
  email: string;
  role: "admin" | "editor" | "viewer";
  invitedByName: string;
  expiresAt: string;
}

export interface AcceptInviteRequest {
  token: string;
  name: string;
  password: string;
}
