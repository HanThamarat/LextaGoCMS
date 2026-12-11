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
  createdAt: Date;
  updatedAt: Date;
}

export type NewLead = Pick<Lead, "name" | "email" | "scope" | "source"> &
  Partial<Pick<Lead, "stage" | "budget" | "notes">>;

export const isLeadSource = (v: unknown): v is LeadSource =>
  typeof v === "string" && (LEAD_SOURCES as readonly string[]).includes(v);

export const isLeadStage = (v: unknown): v is LeadStage =>
  typeof v === "string" && (LEAD_STAGES as readonly string[]).includes(v);
