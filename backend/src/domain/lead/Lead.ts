/** Lead — a brief from the website form, Fastwork, Instagram or a referral. Pure domain: no ORM, no HTTP. */
export const LEAD_SOURCES = ["website", "fastwork", "instagram", "referral"] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

/** Kanban columns in Admin · Leads Pipeline. */
export const LEAD_STAGES = ["new", "contacted", "proposal_sent", "won", "lost"] as const;
export type LeadStage = (typeof LEAD_STAGES)[number];

export interface Lead {
  id: string;
  name: string;
  email: string;
  scope: string;
  source: LeadSource;
  stage: LeadStage;
  budget: number | null; // THB
  notes: string | null;
  /** Order inside its Kanban column, ascending (ties: newest first). */
  position: number;
  createdAt: Date;
  updatedAt: Date;
}

export type NewLead = Pick<Lead, "name" | "email" | "scope" | "source"> &
  Partial<Pick<Lead, "stage" | "budget" | "notes">>;

/** Editable fields (everything but id, stage/position — those move via the board). */
export type LeadPatch = Partial<Pick<Lead, "name" | "email" | "scope" | "source" | "budget" | "notes">>;

export const LEAD_LIMITS = { name: 120, email: 200, scope: 500, notes: 2000, maxBudget: 1_000_000_000 } as const;

/** Stages that still count toward the pipeline value. */
export const OPEN_STAGES: readonly LeadStage[] = ["new", "contacted", "proposal_sent"];

export interface PipelineSummary {
  /** THB — sum of budgets of open leads. */
  pipelineValue: number;
  /** won ÷ (won + lost), 0–100 whole percent; null until one lead is closed. */
  winRate: number | null;
}

export function summarize(leads: readonly Pick<Lead, "stage" | "budget">[]): PipelineSummary {
  let pipelineValue = 0;
  let won = 0;
  let lost = 0;
  for (const l of leads) {
    if (OPEN_STAGES.includes(l.stage)) pipelineValue += l.budget ?? 0;
    else if (l.stage === "won") won++;
    else lost++;
  }
  return { pipelineValue, winRate: won + lost ? Math.round((won / (won + lost)) * 100) : null };
}

export const isLeadSource = (v: unknown): v is LeadSource =>
  typeof v === "string" && (LEAD_SOURCES as readonly string[]).includes(v);

export const isLeadStage = (v: unknown): v is LeadStage =>
  typeof v === "string" && (LEAD_STAGES as readonly string[]).includes(v);
