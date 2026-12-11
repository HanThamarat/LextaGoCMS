import type { Area } from "../user/permissions";
import type { AssignableRole } from "../user/User";

/** Team & Roles limits. "Seats used: 4 of 10" in Figma. */
export const TEAM_POLICY = { maxSeats: 10, inviteTtlDays: 7 } as const;

/** An email invitation to join the admin. The raw token only ever travels in the link. */
export interface Invite {
  id: string;
  email: string; // lower-cased
  role: AssignableRole;
  scope: Area[] | null;
  tokenHash: string;
  locale: string;
  invitedById: string | null;
  invitedByName: string; // snapshot — survives the inviter being removed
  expiresAt: Date;
  acceptedAt: Date | null;
  revokedAt: Date | null;
  createdAt: Date;
}

export type NewInvite = Pick<Invite, "email" | "role" | "scope" | "tokenHash" | "locale" | "invitedById" | "invitedByName" | "expiresAt">;

export type InviteStatus = "pending" | "expired";

export const inviteStatus = (i: Pick<Invite, "expiresAt">, now = new Date()): InviteStatus =>
  i.expiresAt.getTime() > now.getTime() ? "pending" : "expired";

/** What may leave the server — never the token hash. */
export type PublicInvite = Pick<Invite, "id" | "email" | "role" | "scope" | "invitedByName" | "expiresAt" | "createdAt"> & {
  status: InviteStatus;
};

export const toPublicInvite = (i: Invite, now = new Date()): PublicInvite => ({
  id: i.id,
  email: i.email,
  role: i.role,
  scope: i.scope,
  invitedByName: i.invitedByName,
  expiresAt: i.expiresAt,
  createdAt: i.createdAt,
  status: inviteStatus(i, now),
});

export const inviteExpiry = (from: Date) => new Date(from.getTime() + TEAM_POLICY.inviteTtlDays * 86_400_000);

/** Port — implemented in infrastructure (TypeORM). */
export interface InviteRepository {
  create(data: NewInvite): Promise<Invite>;
  findById(id: string): Promise<Invite | null>;
  /** Not accepted, not revoked, not expired at `now`. */
  findValidByToken(tokenHash: string, now: Date): Promise<Invite | null>;
  /** Not accepted and not revoked (may be expired). Oldest first. */
  listOpen(): Promise<Invite[]>;
  findOpenByEmail(email: string): Promise<Invite | null>;
  /** Open and still valid at `now` — counts toward seats. */
  countPending(now: Date): Promise<number>;
  /** New token + new expiry (Resend). */
  renew(id: string, tokenHash: string, expiresAt: Date): Promise<void>;
  /** Race-safe: false if the invite was already accepted/revoked. */
  markAccepted(id: string, at: Date): Promise<boolean>;
  /** Race-safe: false if the invite was already accepted/revoked. */
  markRevoked(id: string, at: Date): Promise<boolean>;
}
