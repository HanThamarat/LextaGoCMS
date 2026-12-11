import type { Area } from "./permissions";
/** Admin user — someone who can sign in to the Lextago admin (Figma: Admin · Team & Roles). Pure domain. */
export const USER_ROLES = ["owner", "admin", "editor", "viewer"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["active", "disabled"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export interface User {
  id: string;
  name: string;
  email: string; // stored lower-cased
  passwordHash: string;
  role: UserRole;
  /** Narrower access for an editor (null = the role's default). See permissions.ts. */
  scope: Area[] | null;
  status: UserStatus;
  failedLoginCount: number;
  lockedUntil: Date | null;
  lastLoginAt: Date | null;
  /** Last authenticated request (throttled) — "Active now" in Team & Roles. */
  lastSeenAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type NewUser = Pick<User, "name" | "email" | "passwordHash" | "role"> & Partial<Pick<User, "status" | "scope">>;

/** What may leave the server — never the hash or lockout counters. */
export type PublicUser = Pick<User, "id" | "name" | "email" | "role" | "scope" | "status" | "lastLoginAt" | "lastSeenAt" | "createdAt">;

export const toPublicUser = (u: User): PublicUser => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  scope: u.scope,
  status: u.status,
  lastLoginAt: u.lastLoginAt,
  lastSeenAt: u.lastSeenAt,
  createdAt: u.createdAt,
});

/** Sign-in notice in Figma: "After 5 wrong passwords the account is locked for 15 minutes." */
export const LOGIN_POLICY = { maxFailedAttempts: 5, lockMinutes: 15 } as const;

export const PASSWORD_POLICY = { minLength: 8, maxLength: 128 } as const;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const isUserRole = (v: unknown): v is UserRole =>
  typeof v === "string" && (USER_ROLES as readonly string[]).includes(v);

export const isLocked = (u: Pick<User, "lockedUntil">, now = new Date()) =>
  u.lockedUntil !== null && u.lockedUntil.getTime() > now.getTime();

/** Roles that can be given to someone else. Owner is created at setup and never handed out. */
export const ASSIGNABLE_ROLES = ["admin", "editor", "viewer"] as const satisfies readonly UserRole[];
export type AssignableRole = (typeof ASSIGNABLE_ROLES)[number];
export const isAssignableRole = (v: unknown): v is AssignableRole =>
  typeof v === "string" && (ASSIGNABLE_ROLES as readonly string[]).includes(v);
