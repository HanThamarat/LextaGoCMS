import type { NewUser, User, UserStatus } from "./User";

/** What Team & Roles may change on a member. Only keys that are present are written. */
export type MemberPatch = Partial<Pick<User, "role" | "scope" | "status">>;

/** Port — implemented in infrastructure (TypeORM). */
export interface UserRepository {
  count(): Promise<number>;
  /** Members in `status` (default: all), oldest first, optionally filtered by name/email. */
  list(filter?: { search?: string; status?: UserStatus }): Promise<User[]>;
  countActive(): Promise<number>;
  create(data: NewUser): Promise<User>;
  findById(id: string): Promise<User | null>;
  /** Expects a normalized (lower-cased) email. */
  findByEmail(email: string): Promise<User | null>;
  updateMember(id: string, patch: MemberPatch): Promise<User | null>;
  delete(id: string): Promise<void>;
  /** Stamps last_seen_at. */
  touchLastSeen(id: string, at: Date): Promise<void>;
  /** Atomically adds one failed attempt and returns the new count. */
  incrementFailedLogins(id: string): Promise<number>;
  /** Sets the lock and resets the failed-attempt counter. */
  lock(id: string, until: Date): Promise<void>;
  /** Successful sign-in: clears counter + lock, stamps last_login_at. */
  recordSuccessfulLogin(id: string, at: Date): Promise<void>;
  /** New password: also clears counter + lock. */
  updatePassword(id: string, passwordHash: string): Promise<void>;
}
