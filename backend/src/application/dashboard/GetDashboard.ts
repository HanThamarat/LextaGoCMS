import { LEAD_SOURCES, type Lead, type LeadSource } from "../../domain/lead/Lead";
import type { LeadRepository } from "../../domain/lead/LeadRepository";
import type { DayRange } from "../../domain/shared/DayRange";
import { STUDIO_TIME_ZONE } from "../../domain/shared/DayRange";
import type { UserRole } from "../../domain/user/User";
import { can } from "../../domain/user/permissions";

/** "Last 7 / 30 / 90 days" dropdown on the Leads & visitors chart. */
export const DASHBOARD_RANGES = [7, 30, 90] as const;
export type DashboardRange = (typeof DASHBOARD_RANGES)[number];

export interface Dashboard {
  range: { days: DashboardRange; from: string; to: string; timeZone: string };
  leads: {
    /** Created in the range. */
    total: number;
    /** Created in the same-length range just before. */
    previous: number;
    /** % change vs previous; null when previous is 0. */
    deltaPct: number | null;
    /** Leads still in the "new" column (any age) — sidebar badge. */
    awaitingReply: number;
  };
  sources: Array<{ source: LeadSource; count: number; pct: number }>;
  series: Array<{ day: string; leads: number }>;
  /** Only for roles that can view leads (editors see aggregates, not client names). */
  recentLeads: Lead[] | null;
}

/** Calendar day `YYYY-MM-DD` of `date` in `timeZone`. */
function dayIn(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Admin · Dashboard. Visitors and Fastwork are not tracked yet, so they are not part of this. */
export class GetDashboard {
  constructor(
    private readonly leads: LeadRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(role: UserRole, query: { days?: unknown } = {}): Promise<Dashboard> {
    const asked = Number(query.days);
    const days: DashboardRange = (DASHBOARD_RANGES as readonly number[]).includes(asked)
      ? (asked as DashboardRange)
      : 30;
    const timeZone = STUDIO_TIME_ZONE;
    const to = dayIn(this.now(), timeZone);
    const range: DayRange = { from: addDays(to, -(days - 1)), to, timeZone };
    const previousRange: DayRange = { from: addDays(range.from, -days), to: addDays(range.from, -1), timeZone };

    const showLeads = can({ role }, "leads", "view");
    const [total, previous, bySource, daily, awaitingReply, recentLeads] = await Promise.all([
      this.leads.countCreated(range),
      this.leads.countCreated(previousRange),
      this.leads.countBySource(range),
      this.leads.dailyCounts(range),
      this.leads.countByStage("new"),
      showLeads ? this.leads.findRecent(5) : Promise.resolve(null),
    ]);

    return {
      range: { days, from: range.from, to: range.to, timeZone },
      leads: {
        total,
        previous,
        deltaPct: previous ? Math.round(((total - previous) / previous) * 100) : null,
        awaitingReply,
      },
      sources: LEAD_SOURCES.map((source) => ({
        source,
        count: bySource[source],
        pct: total ? Math.round((bySource[source] / total) * 100) : 0,
      })),
      series: daily.map(({ day, count }) => ({ day, leads: count })),
      recentLeads,
    };
  }
}
