import type { SessionRevoker } from "../../domain/auth/SessionRevoker";
import { ForbiddenError, NotFoundError, ValidationError } from "../../domain/shared/DomainError";
import type { InviteRepository } from "../../domain/team/Invite";
import type { TeamActivityRepository } from "../../domain/team/TeamActivity";
import { permissionsFor } from "../../domain/user/permissions";
import { isAssignableRole, isUserRole, USER_STATUSES, toPublicUser, type PublicUser, type User, type UserRole, type UserStatus } from "../../domain/user/User";
import type { MemberPatch, UserRepository } from "../../domain/user/UserRepository";
import { has } from "../shared/validate";
import { assertSeatFree, parseScope, seatUsage } from "./teamInput";

export interface UpdateMemberInput {
  role?: unknown;
  scope?: unknown;
  status?: unknown;
}

/** Guards shared by every change to somebody else's account. */
export function assertEditable(actor: Pick<User, "id">, target: User | null): User {
  if (!target) throw new NotFoundError("Member not found.", "member_not_found");
  if (target.role === "owner") throw new ForbiddenError("The owner can't be changed.", "owner_locked");
  if (target.id === actor.id) throw new ForbiddenError("You can't change your own access.", "cannot_edit_self");
  return target;
}

/** Change a member's role, scope or status (disable = can't sign in, sessions end at once). */
export class UpdateMember {
  constructor(
    private readonly users: UserRepository,
    private readonly invites: InviteRepository,
    private readonly activity: TeamActivityRepository,
    private readonly sessions: SessionRevoker,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(actor: User, id: string, input: UpdateMemberInput): Promise<PublicUser & { permissions: object }> {
    const target = assertEditable(actor, await this.users.findById(id));
    const patch: MemberPatch = {};

    let role: UserRole = target.role;
    if (has(input, "role")) {
      if (input.role === "owner") throw new ValidationError("Owner can't be handed out.", "owner_not_assignable");
      if (!isUserRole(input.role) || !isAssignableRole(input.role)) {
        throw new ValidationError("Role must be admin, editor or viewer.", "invalid_role");
      }
      role = input.role;
      if (role !== target.role) patch.role = role;
    }

    // A scope only makes sense for editors: changing role away from editor resets it.
    const scope = parseScope(has(input, "scope") ? input.scope : undefined, role);
    if (scope !== undefined) patch.scope = scope;
    else if (patch.role) patch.scope = null;

    if (has(input, "status")) {
      if (!(USER_STATUSES as readonly unknown[]).includes(input.status)) {
        throw new ValidationError("Status must be active or disabled.", "invalid_status");
      }
      if (input.status !== target.status) patch.status = input.status as UserStatus;
    }

    if (patch.status === "active") assertSeatFree(await seatUsage(this.users, this.invites, this.now()));

    const updated = (await this.users.updateMember(target.id, patch))!;
    if (patch.status === "disabled") await this.sessions.revokeAllForUser(target.id);

    const who = { actorId: actor.id, actorName: actor.name, targetEmail: target.email, targetName: target.name };
    if (patch.role) await this.activity.record({ ...who, action: "member.role_changed", meta: { from: target.role, to: patch.role } });
    if (has(patch, "scope") && JSON.stringify(patch.scope) !== JSON.stringify(target.scope)) {
      await this.activity.record({ ...who, action: "member.scope_changed", meta: { from: target.scope, to: patch.scope } });
    }
    if (patch.status) {
      await this.activity.record({ ...who, action: patch.status === "disabled" ? "member.disabled" : "member.enabled", meta: null });
    }

    return { ...toPublicUser(updated), permissions: permissionsFor(updated) };
  }
}
