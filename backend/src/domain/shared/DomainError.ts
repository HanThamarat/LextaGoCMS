/**
 * Base for business-rule violations. Presentation maps these to HTTP codes.
 * `code` is a stable machine key the frontend translates (the message is English, for logs/devs).
 */
export class DomainError extends Error {
  constructor(
    message: string,
    readonly code?: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends DomainError {}
export class NotFoundError extends DomainError {}
export class ConflictError extends DomainError {}
/** Not signed in, or credentials are wrong. */
export class UnauthorizedError extends DomainError {}
/** Signed in, but the role is not allowed to do this. */
export class ForbiddenError extends DomainError {}
/** Too many wrong passwords — see LOGIN_POLICY. */
export class AccountLockedError extends DomainError {
  constructor(readonly lockedUntil: Date) {
    super("Too many wrong passwords. This account is locked for a while — try again later.", "account_locked");
  }
}
