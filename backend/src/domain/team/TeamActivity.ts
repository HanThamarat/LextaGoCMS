/** Team & Roles → Activity log. Team events only (no sign-ins). */
export const TEAM_ACTIONS = [
  "member.invited",
  "member.joined",
  "member.role_changed",
  "member.scope_changed",
  "member.disabled",
  "member.enabled",
  "member.removed",
  "invite.resent",
  "invite.revoked",
] as const;
export type TeamAction = (typeof TEAM_ACTIONS)[number];

export interface TeamActivity {
  id: string;
  actorId: string | null;
  actorName: string; // snapshot
  action: TeamAction;
  targetEmail: string | null;
  targetName: string | null;
  /** Extra facts, e.g. `{ from: "editor", to: "admin" }`. */
  meta: Record<string, unknown> | null;
  createdAt: Date;
}

export type NewTeamActivity = Omit<TeamActivity, "id" | "createdAt">;

export const ACTIVITY_PAGE = { default: 50, max: 100 } as const;

export interface TeamActivityRepository {
  record(entry: NewTeamActivity): Promise<void>;
  /** Newest first. */
  list(limit: number, offset: number): Promise<{ items: TeamActivity[]; total: number }>;
}
