/** A "Forgot password?" request. The raw token is never stored. */
export interface PasswordReset {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

export const PASSWORD_RESET_TTL_MINUTES = 30;

export interface PasswordResetRepository {
  create(data: Pick<PasswordReset, "userId" | "tokenHash" | "expiresAt">): Promise<PasswordReset>;
  /** Unused and not expired at `now`. */
  findValid(tokenHash: string, now: Date): Promise<PasswordReset | null>;
  /** Marks the token used; false if it was already used (race-safe). */
  markUsed(id: string, at: Date): Promise<boolean>;
  /** Kills all open tokens for a user (new request or password changed). */
  invalidateForUser(userId: string, at: Date): Promise<void>;
}
