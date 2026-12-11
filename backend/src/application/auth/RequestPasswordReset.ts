import { PASSWORD_RESET_TTL_MINUTES, type PasswordResetRepository } from "../../domain/auth/PasswordReset";
import type { ResetLinkSender } from "../../domain/auth/ResetLinkSender";
import type { TokenService } from "../../domain/auth/TokenService";
import { ValidationError } from "../../domain/shared/DomainError";
import { normalizeEmail } from "../../domain/user/User";
import type { UserRepository } from "../../domain/user/UserRepository";
import { EMAIL_RE, text } from "../shared/validate";

export interface RequestPasswordResetInput {
  email?: unknown;
  locale?: unknown;
}

/** "Forgot password?" — always succeeds from the caller's view, so emails can't be enumerated. */
export class RequestPasswordReset {
  constructor(
    private readonly users: UserRepository,
    private readonly resets: PasswordResetRepository,
    private readonly tokens: TokenService,
    private readonly sender: ResetLinkSender,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: RequestPasswordResetInput): Promise<void> {
    const email = normalizeEmail(text(input.email, 200));
    if (!EMAIL_RE.test(email)) throw new ValidationError("Please enter a valid email address.", "invalid_email");
    const locale = text(input.locale, 5);

    const user = await this.users.findByEmail(email);
    if (!user || user.status !== "active") return;

    const now = this.now();
    await this.resets.invalidateForUser(user.id, now);
    const { token, hash } = this.tokens.generate();
    const expiresAt = new Date(now.getTime() + PASSWORD_RESET_TTL_MINUTES * 60_000);
    await this.resets.create({ userId: user.id, tokenHash: hash, expiresAt });
    await this.sender.send({ to: user.email, name: user.name, token, locale, expiresAt });
  }
}
