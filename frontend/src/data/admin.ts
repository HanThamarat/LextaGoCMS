import type { BadgeStatus } from "@/components/ui/Badge";
import type { LeadSource, LeadStage } from "@/store/leads/types";
import type { UserRole } from "@/store/auth/types";
import type { PostStatus } from "@/store/posts/types";
import type { ProjectAccent, ProjectStatus } from "@/store/projects/types";

/** Non-text admin data (colors, mappings). Labels live in the dictionary `admin.*`. */

/** Pipeline stage → Badge status. */
export const stageBadge: Record<LeadStage, BadgeStatus> = {
  new: "new",
  contacted: "progress",
  proposal_sent: "progress",
  won: "shipped",
  lost: "blocked",
};

/** Kanban column header dot (Figma: New lime · Contacted indigo · Proposal amber · Won mint). */
export const stageDot: Record<LeadStage, string> = {
  new: "bg-lime-400",
  contacted: "bg-indigo-500",
  proposal_sent: "bg-amber-500",
  won: "bg-mint-500",
  lost: "bg-coral-500",
};

export const projectStatusBadge: Record<ProjectStatus, BadgeStatus> = {
  published: "shipped",
  draft: "progress",
};

/** Blog post status → Badge (Figma: Published mint · Draft amber · Scheduled indigo). */
export const postStatusBadge: Record<PostStatus, BadgeStatus> = {
  published: "shipped",
  draft: "progress",
  scheduled: "new",
};

/** Lead sources bar colors (Figma: Website indigo · Fastwork lime · Instagram amber · Referral mint). */
export const sourceBarTone: Record<LeadSource, string> = {
  website: "bg-indigo-500",
  fastwork: "bg-lime-400",
  instagram: "bg-amber-500",
  referral: "bg-mint-500",
};

/** Project fallback cover (no image) — gradient per accent. */
export const accentCover: Record<ProjectAccent, string> = {
  indigo: "bg-linear-135 from-indigo-500 to-ink-800",
  coral: "bg-linear-135 from-coral-500 to-ink-800",
  mint: "bg-linear-135 from-mint-500 to-ink-800",
  lime: "bg-linear-135 from-lime-400 to-ink-800",
};

export const accentSwatch: Record<ProjectAccent, string> = {
  indigo: "bg-indigo-500",
  coral: "bg-coral-500",
  mint: "bg-mint-500",
  lime: "bg-lime-400",
};

/** Role pill colours (Figma Team & Roles: Owner lime · Admin indigo · Editor amber · Viewer muted). */
export const roleTone: Record<UserRole, string> = {
  owner: "bg-lime-400 text-on-lime",
  admin: "bg-indigo-500 text-white",
  editor: "bg-amber-500 text-on-lime",
  viewer: "bg-ink-800 text-ink-300",
};

/** Member status → Badge status. "invited" = a pending invite row. */
export const memberStatusBadge = {
  active: "shipped",
  disabled: "blocked",
  invited: "new",
  expired: "progress",
} as const satisfies Record<string, BadgeStatus>;
