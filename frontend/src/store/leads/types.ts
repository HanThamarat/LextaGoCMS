/** Mirrors backend domain/lead/Lead.ts. */
export const LEAD_SOURCES = ["website", "fastwork", "instagram", "referral"] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export type LeadStage = "new" | "contacted" | "proposal_sent" | "won" | "lost";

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
  createdAt: string;
  updatedAt: string;
}

export interface CreateLeadRequest {
  name: string;
  email: string;
  scope: string;
  source?: LeadSource;
}
