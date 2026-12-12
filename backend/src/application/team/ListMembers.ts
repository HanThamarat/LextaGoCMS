import type { InviteRepository } from "../../domain/team/Invite";
import { permissionsFor } from "../../domain/user/permissions";
import { toPublicUser, type PublicUser } from "../../domain/user/User";
import type { UserRepository } from "../../domain/user/UserRepository";
import { text } from "../shared/validate";
import { seatUsage } from "./teamInput";

export interface MemberListing {
  members: Array<PublicUser & { permissions: ReturnType<typeof permissionsFor> }>;
  seats: { used: number; pending: number; max: number };
}

/** Members table (+ "Seats used: 4 of 10"). `permissions` lets the UI derive the Scope column. */
export class ListMembers {
  constructor(
    private readonly users: UserRepository,
    private readonly invites: InviteRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(query: { search?: unknown } = {}): Promise<MemberListing> {
    const search = text(query.search, 100);
    const [list, seats] = await Promise.all([
      this.users.list(search ? { search } : {}),
      seatUsage(this.users, this.invites, this.now()),
    ]);
    return { members: list.map((u) => ({ ...toPublicUser(u), permissions: permissionsFor(u) })), seats };
  }
}
