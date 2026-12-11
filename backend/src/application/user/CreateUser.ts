import type { PasswordHasher } from "../../domain/auth/PasswordHasher";
import { ConflictError, ValidationError } from "../../domain/shared/DomainError";
import type { Area } from "../../domain/user/permissions";
import { isUserRole, normalizeEmail, type User } from "../../domain/user/User";
import type { UserRepository } from "../../domain/user/UserRepository";
import { EMAIL_RE, password, text } from "../shared/validate";
import { assertPasswordPolicy } from "./passwordPolicy";

export interface CreateUserInput {
  name?: unknown;
  email?: unknown;
  password?: unknown;
  role?: unknown;
  /** Already validated by the caller (see parseScope). Editors only. */
  scope?: Area[] | null;
}

/** Adds an admin user. Used by the `user:create` CLI now; by "Invite member" later. */
export class CreateUser {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async execute(input: CreateUserInput): Promise<User> {
    const name = text(input.name, 120);
    const email = normalizeEmail(text(input.email, 200));
    const plain = password(input.password, 200);
    if (!name) throw new ValidationError("Name is required.");
    if (!EMAIL_RE.test(email)) throw new ValidationError("Please enter a valid email address.");
    if (!isUserRole(input.role)) throw new ValidationError("Role must be owner, admin, editor or viewer.");
    assertPasswordPolicy(plain);

    if (await this.users.findByEmail(email)) throw new ConflictError("A user with this email already exists.");

    return this.users.create({ name, email, role: input.role, scope: input.scope ?? null, passwordHash: await this.hasher.hash(plain) });
  }
}
