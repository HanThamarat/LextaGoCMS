import type { Lead, LeadSource } from "../leads/types";

/** Mirrors backend application/dashboard/GetDashboard.ts. */
export const DASHBOARD_RANGES = [7, 30, 90] as const;
export type DashboardRange = (typeof DASHBOARD_RANGES)[number];

export interface Dashboard {
  range: { days: DashboardRange; from: string; to: string; timeZone: string };
  leads: { total: number; previous: number; deltaPct: number | null; awaitingReply: number };
  sources: Array<{ source: LeadSource; count: number; pct: number }>;
  series: Array<{ day: string; leads: number }>;
  /** null when the role can't view leads. */
  recentLeads: Lead[] | null;
}
