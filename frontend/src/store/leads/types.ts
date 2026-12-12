/** Mirrors backend domain/lead/Lead.ts. */
export const LEAD_SOURCES = ["website", "fastwork", "instagram", "referral"] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export const LEAD_STAGES = ["new", "contacted", "proposal_sent", "won", "lost"] as const;
export type LeadStage = (typeof LEAD_STAGES)[number];

/** Kanban columns in Figma order; `lost` only shows behind the "Show lost" toggle. */
export const BOARD_STAGES = ["new", "contacted", "proposal_sent", "won"] as const satisfies readonly LeadStage[];

/** Backend LEAD_LIMITS. */
export const LEAD_LIMITS = { name: 120, email: 200, scope: 500, notes: 2000, maxBudget: 1_000_000_000 } as const;

export interface Lead {
  id: string;
  name: string;
  email: string;
  scope: string;
  source: LeadSource;
  stage: LeadStage;
  /** THB */
  budget: number | null;
  notes: string | null;
  /** Order inside its column. */
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface PipelineSummary {
  /** THB — open leads. */
  pipelineValue: number;
  /** Percent; null until a lead is won or lost. */
  winRate: number | null;
}

export interface LeadBoard {
  leads: Lead[];
  summary: PipelineSummary;
}

export interface LeadInput {
  name: string;
  email: string;
  scope: string;
  source: LeadSource;
  budget: number | null;
  notes: string | null;
}

export interface CreateLeadRequest {
  name: string;
  email: string;
  scope: string;
  source?: LeadSource;
}
