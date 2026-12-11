import type { SessionRevoker } from "../../domain/auth/SessionRevoker";
import type { TeamActivityRepository } from "../../domain/team/TeamActivity";
import type { User } from "../../domain/user/User";
import type { UserRepository } from "../../domain/user/UserRepository";
import { assertEditable } from "./UpdateMember";

/** Deletes a member for good (use "disabled" to keep the account). Signs them out everywhere first. */
export class RemoveMember {
  constructor(
    private readonly users: UserRepository,
    private readonly activity: TeamActivityRepository,
    private readonly sessions: SessionRevoker,
  ) {}

  async execute(actor: User, id: string): Promise<void> {
    const target = assertEditable(actor, await this.users.findById(id));
    await this.sessions.revokeAllForUser(target.id);
    await this.users.delete(target.id);
    await this.activity.record({
      actorId: actor.id,
      actorName: actor.name,
      action: "member.removed",
      targetEmail: target.email,
      targetName: target.name,
      meta: { role: target.role },
    });
  }
}
