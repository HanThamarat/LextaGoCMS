import type { BadgeStatus } from "@/components/ui/Badge";
import type { LeadSource, LeadStage } from "@/store/leads/types";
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

export const projectStatusBadge: Record<ProjectStatus, BadgeStatus> = {
  published: "shipped",
  draft: "progress",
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
