/** Port — signs a user out everywhere (after a password reset, or when disabled). */
export interface SessionRevoker {
  revokeAllForUser(userId: string): Promise<void>;
}
