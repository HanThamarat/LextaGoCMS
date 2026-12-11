import type { PasswordHasher } from "../../domain/auth/PasswordHasher";
import type { PasswordResetRepository } from "../../domain/auth/PasswordReset";
import type { SessionRevoker } from "../../domain/auth/SessionRevoker";
import type { TokenService } from "../../domain/auth/TokenService";
import { ValidationError } from "../../domain/shared/DomainError";
import type { UserRepository } from "../../domain/user/UserRepository";
import { password, text } from "../shared/validate";
import { assertPasswordPolicy } from "../user/passwordPolicy";

export interface ResetPasswordInput {
  token?: unknown;
  password?: unknown;
}

const INVALID_LINK = "This reset link is invalid or has expired. Request a new one.";

/** Sets a new password from a reset link, unlocks the account and signs out every session. */
export class ResetPassword {
  constructor(
    private readonly users: UserRepository,
    private readonly resets: PasswordResetRepository,
    private readonly tokens: TokenService,
    private readonly hasher: PasswordHasher,
    private readonly sessions: SessionRevoker,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: ResetPasswordInput): Promise<void> {
    const token = text(input.token, 200);
    const plain = password(input.password, 200);
    if (!token) throw new ValidationError(INVALID_LINK, "invalid_reset_token");
    assertPasswordPolicy(plain);

    const now = this.now();
    const reset = await this.resets.findValid(this.tokens.hash(token), now);
    if (!reset || !(await this.resets.markUsed(reset.id, now))) throw new ValidationError(INVALID_LINK, "invalid_reset_token");

    await this.users.updatePassword(reset.userId, await this.hasher.hash(plain));
    await this.resets.invalidateForUser(reset.userId, now);
    await this.sessions.revokeAllForUser(reset.userId);
  }
}
