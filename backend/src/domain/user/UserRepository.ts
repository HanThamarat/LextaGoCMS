import type { NewUser, User } from "./User";

/** Port — implemented in infrastructure (TypeORM). */
export interface UserRepository {
  count(): Promise<number>;
  create(data: NewUser): Promise<User>;
  findById(id: string): Promise<User | null>;
  /** Expects a normalized (lower-cased) email. */
  findByEmail(email: string): Promise<User | null>;
  /** Atomically adds one failed attempt and returns the new count. */
  incrementFailedLogins(id: string): Promise<number>;
  /** Sets the lock and resets the failed-attempt counter. */
  lock(id: string, until: Date): Promise<void>;
  /** Successful sign-in: clears counter + lock, stamps last_login_at. */
  recordSuccessfulLogin(id: string, at: Date): Promise<void>;
  /** New password: also clears counter + lock. */
  updatePassword(id: string, passwordHash: string): Promise<void>;
}
