import type { PasswordHasher } from "../../domain/auth/PasswordHasher";
import type { TokenService } from "../../domain/auth/TokenService";
import { ConflictError, ValidationError } from "../../domain/shared/DomainError";
import type { InviteRepository } from "../../domain/team/Invite";
import type { TeamActivityRepository } from "../../domain/team/TeamActivity";
import type { User } from "../../domain/user/User";
import type { UserRepository } from "../../domain/user/UserRepository";
import { password, text } from "../shared/validate";
import type { CreateUser } from "../user/CreateUser";
import { assertPasswordPolicy } from "../user/passwordPolicy";

const INVALID_LINK = "This invite link is invalid or has expired. Ask for a new one.";

/** public — checks an invite link and says who it is for (so the page can greet them). */
export class VerifyInvite {
  constructor(
    private readonly invites: InviteRepository,
    private readonly tokens: TokenService,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(rawToken: unknown) {
    const token = text(rawToken, 200);
    const invite = token ? await this.invites.findValidByToken(this.tokens.hash(token), this.now()) : null;
    if (!invite) throw new ValidationError(INVALID_LINK, "invalid_invite_token");
    return { email: invite.email, role: invite.role, invitedByName: invite.invitedByName, expiresAt: invite.expiresAt };
  }
}

export interface AcceptInviteInput {
  token?: unknown;
  name?: unknown;
  password?: unknown;
}

/** public — the invitee picks a name + password; the invite is single-use. Returns the new user (caller signs them in). */
export class AcceptInvite {
  constructor(
    private readonly users: UserRepository,
    private readonly invites: InviteRepository,
    private readonly activity: TeamActivityRepository,
    private readonly tokens: TokenService,
    private readonly createUser: CreateUser,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: AcceptInviteInput): Promise<User> {
    const token = text(input.token, 200);
    if (!token) throw new ValidationError(INVALID_LINK, "invalid_invite_token");
    // Validate the form first so a typo in the password doesn't burn the invite.
    const plain = password(input.password, 200);
    assertPasswordPolicy(plain);
    if (!text(input.name, 120)) throw new ValidationError("Name is required.", "name_required");

    const now = this.now();
    const invite = await this.invites.findValidByToken(this.tokens.hash(token), now);
    if (!invite) throw new ValidationError(INVALID_LINK, "invalid_invite_token");
    if (await this.users.findByEmail(invite.email)) throw new ConflictError("This person is already a member.", "member_exists");
    if (!(await this.invites.markAccepted(invite.id, now))) throw new ValidationError(INVALID_LINK, "invalid_invite_token");

    const user = await this.createUser.execute({
      name: input.name,
      email: invite.email,
      password: plain,
      role: invite.role,
      scope: invite.scope,
    });
    await this.users.recordSuccessfulLogin(user.id, now);
    await this.activity.record({
      actorId: user.id,
      actorName: user.name,
      action: "member.joined",
      targetEmail: user.email,
      targetName: user.name,
      meta: { role: user.role, invitedBy: invite.invitedByName },
    });
    return { ...user, lastLoginAt: now, lastSeenAt: now };
  }
}
