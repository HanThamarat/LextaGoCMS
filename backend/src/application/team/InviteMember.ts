import type { TokenService } from "../../domain/auth/TokenService";
import { ConflictError, ValidationError } from "../../domain/shared/DomainError";
import { inviteExpiry, toPublicInvite, type InviteRepository, type PublicInvite } from "../../domain/team/Invite";
import type { InviteLinkSender } from "../../domain/team/InviteLinkSender";
import type { TeamActivityRepository } from "../../domain/team/TeamActivity";
import { isAssignableRole, normalizeEmail, type User } from "../../domain/user/User";
import type { UserRepository } from "../../domain/user/UserRepository";
import { EMAIL_RE, has, text } from "../shared/validate";
import { assertSeatFree, parseScope, seatUsage } from "./teamInput";

export interface InviteMemberInput {
  email?: unknown;
  role?: unknown;
  scope?: unknown;
  locale?: unknown;
}

/** "Invite member" modal: email + role (+ editor scope) → a link that lets them set their own password. */
export class InviteMember {
  constructor(
    private readonly users: UserRepository,
    private readonly invites: InviteRepository,
    private readonly activity: TeamActivityRepository,
    private readonly tokens: TokenService,
    private readonly sender: InviteLinkSender,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(actor: User, input: InviteMemberInput): Promise<PublicInvite> {
    const email = normalizeEmail(text(input.email, 200));
    if (!EMAIL_RE.test(email)) throw new ValidationError("Please enter a valid email address.", "invalid_email");
    if (input.role === "owner") throw new ValidationError("Owner can't be handed out.", "owner_not_assignable");
    if (!isAssignableRole(input.role)) throw new ValidationError("Role must be admin, editor or viewer.", "invalid_role");
    const role = input.role;
    const scope = (has(input, "scope") ? parseScope(input.scope, role) : null) ?? null;
    const locale = text(input.locale, 5) || "en";

    if (await this.users.findByEmail(email)) throw new ConflictError("This person is already a member.", "member_exists");

    const now = this.now();
    const open = await this.invites.findOpenByEmail(email);
    if (open) {
      // A lapsed invite is just clutter — retire it so a fresh one can be sent.
      if (open.expiresAt.getTime() > now.getTime()) {
        throw new ConflictError("This email already has a pending invite. Resend it instead.", "invite_exists");
      }
      await this.invites.markRevoked(open.id, now);
    }

    assertSeatFree(await seatUsage(this.users, this.invites, now));

    const { token, hash } = this.tokens.generate();
    const invite = await this.invites.create({
      email,
      role,
      scope,
      locale,
      tokenHash: hash,
      invitedById: actor.id,
      invitedByName: actor.name,
      expiresAt: inviteExpiry(now),
    });
    await this.sender.send({ to: email, invitedByName: actor.name, role, token, locale, expiresAt: invite.expiresAt });
    await this.activity.record({
      actorId: actor.id,
      actorName: actor.name,
      action: "member.invited",
      targetEmail: email,
      targetName: null,
      meta: { role, scope },
    });
    return toPublicInvite(invite, now);
  }
}
