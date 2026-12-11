import type { PasswordHasher } from "../../domain/auth/PasswordHasher";
import { AccountLockedError, UnauthorizedError, ValidationError } from "../../domain/shared/DomainError";
import { isLocked, LOGIN_POLICY, normalizeEmail, PASSWORD_POLICY, type User } from "../../domain/user/User";
import type { UserRepository } from "../../domain/user/UserRepository";
import { password, text } from "../shared/validate";

export interface AuthenticateUserInput {
  email?: unknown;
  password?: unknown;
}

const WRONG_CREDENTIALS = "Email or password is incorrect.";

/** Sign in with email + password. Locks the account after LOGIN_POLICY.maxFailedAttempts. */
export class AuthenticateUser {
  /** Hash of a random string — verified against when the email is unknown so timing doesn't leak it. */
  private dummyHash: Promise<string> | null = null;

  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: AuthenticateUserInput): Promise<User> {
    const email = normalizeEmail(text(input.email, 200));
    const plain = password(input.password, PASSWORD_POLICY.maxLength);
    if (!email || !plain) throw new ValidationError("Email and password are required.", "credentials_required");

    const user = await this.users.findByEmail(email);
    if (!user) {
      this.dummyHash ??= this.hasher.hash("timing-equaliser-" + Math.random());
      await this.hasher.verify(plain, await this.dummyHash);
      throw new UnauthorizedError(WRONG_CREDENTIALS, "invalid_credentials");
    }

    const now = this.now();
    if (isLocked(user, now)) throw new AccountLockedError(user.lockedUntil!);

    if (!(await this.hasher.verify(plain, user.passwordHash))) {
      const attempts = await this.users.incrementFailedLogins(user.id);
      if (attempts >= LOGIN_POLICY.maxFailedAttempts) {
        const until = new Date(now.getTime() + LOGIN_POLICY.lockMinutes * 60_000);
        await this.users.lock(user.id, until);
        throw new AccountLockedError(until);
      }
      throw new UnauthorizedError(WRONG_CREDENTIALS, "invalid_credentials");
    }

    // Right password — only now reveal that the account is disabled.
    if (user.status !== "active") throw new UnauthorizedError("This account has been disabled. Ask the owner.", "account_disabled");

    await this.users.recordSuccessfulLogin(user.id, now);
    return { ...user, failedLoginCount: 0, lockedUntil: null, lastLoginAt: now };
  }
}
