import type { TokenService } from "../../domain/auth/TokenService";
import { NotFoundError } from "../../domain/shared/DomainError";
import { inviteExpiry, toPublicInvite, type Invite, type InviteRepository, type PublicInvite } from "../../domain/team/Invite";
import type { InviteLinkSender } from "../../domain/team/InviteLinkSender";
import type { TeamActivityRepository } from "../../domain/team/TeamActivity";
import type { User } from "../../domain/user/User";

/** Invites tab (and the "Invited" row of Members): list, Resend, Revoke. */
export class ListInvites {
  constructor(
    private readonly invites: InviteRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(): Promise<PublicInvite[]> {
    const now = this.now();
    return (await this.invites.listOpen()).map((i) => toPublicInvite(i, now));
  }
}

async function openInvite(invites: InviteRepository, id: string): Promise<Invite> {
  const invite = await invites.findById(id);
  if (!invite || invite.acceptedAt || invite.revokedAt) throw new NotFoundError("Invite not found.", "invite_not_found");
  return invite;
}

/** New link + a fresh 7 days. The old link stops working. */
export class ResendInvite {
  constructor(
    private readonly invites: InviteRepository,
    private readonly activity: TeamActivityRepository,
    private readonly tokens: TokenService,
    private readonly sender: InviteLinkSender,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(actor: User, id: string): Promise<PublicInvite> {
    const invite = await openInvite(this.invites, id);
    const now = this.now();
    const { token, hash } = this.tokens.generate();
    const expiresAt = inviteExpiry(now);
    await this.invites.renew(invite.id, hash, expiresAt);
    const renewed = { ...invite, tokenHash: hash, expiresAt };
    await this.sender.send({
      to: invite.email,
      invitedByName: actor.name,
      role: invite.role,
      token,
      locale: invite.locale,
      expiresAt,
    });
    await this.activity.record({
      actorId: actor.id,
      actorName: actor.name,
      action: "invite.resent",
      targetEmail: invite.email,
      targetName: null,
      meta: null,
    });
    return toPublicInvite(renewed, now);
  }
}

export class RevokeInvite {
  constructor(
    private readonly invites: InviteRepository,
    private readonly activity: TeamActivityRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(actor: User, id: string): Promise<void> {
    const invite = await openInvite(this.invites, id);
    if (!(await this.invites.markRevoked(invite.id, this.now()))) {
      throw new NotFoundError("Invite not found.", "invite_not_found");
    }
    await this.activity.record({
      actorId: actor.id,
      actorName: actor.name,
      action: "invite.revoked",
      targetEmail: invite.email,
      targetName: null,
      meta: null,
    });
  }
}
