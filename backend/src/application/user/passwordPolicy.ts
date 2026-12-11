import { ValidationError } from "../../domain/shared/DomainError";
import { PASSWORD_POLICY } from "../../domain/user/User";

export function assertPasswordPolicy(plain: string): void {
  if (plain.length < PASSWORD_POLICY.minLength) {
    throw new ValidationError(`Password must be at least ${PASSWORD_POLICY.minLength} characters.`, "password_too_short");
  }
  if (plain.length > PASSWORD_POLICY.maxLength) {
    throw new ValidationError(`Password must be at most ${PASSWORD_POLICY.maxLength} characters.`, "password_too_long");
  }
}
