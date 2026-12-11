import type { User } from "../../domain/user/User";
import type { UserRepository } from "../../domain/user/UserRepository";

/** Resolves the user behind a session. Disabled/deleted users count as signed out. */
export class GetCurrentUser {
  constructor(private readonly users: UserRepository) {}

  async execute(id: string): Promise<User | null> {
    const user = await this.users.findById(id);
    return user && user.status === "active" ? user : null;
  }
}
