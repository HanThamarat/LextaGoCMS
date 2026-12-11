import type { User } from "../../domain/user/User";
import type { UserRepository } from "../../domain/user/UserRepository";
import type { CreateUser, CreateUserInput } from "./CreateUser";

/** Boot-time bootstrap: creates the first user from env, only while no user exists. Idempotent. */
export class SeedInitialUser {
  constructor(
    private readonly users: UserRepository,
    private readonly createUser: CreateUser,
  ) {}

  /** Returns the created user, or null when users already exist. */
  async execute(input: CreateUserInput): Promise<User | null> {
    if ((await this.users.count()) > 0) return null;
    return this.createUser.execute(input);
  }
}
