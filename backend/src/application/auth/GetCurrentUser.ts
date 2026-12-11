import type { User } from "../../domain/user/User";
import type { UserRepository } from "../../domain/user/UserRepository";

/** "Active now" in Team & Roles: refresh last_seen_at at most this often per member. */
const SEEN_EVERY_MS = 5 * 60_000;

/** Resolves the user behind a session. Disabled/deleted users count as signed out. */
export class GetCurrentUser {
  constructor(
    private readonly users: UserRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(id: string): Promise<User | null> {
    const user = await this.users.findById(id);
    if (!user || user.status !== "active") return null;

    const now = this.now();
    if (!user.lastSeenAt || now.getTime() - user.lastSeenAt.getTime() > SEEN_EVERY_MS) {
      await this.users.touchLastSeen(user.id, now);
      return { ...user, lastSeenAt: now };
    }
    return user;
  }
}
