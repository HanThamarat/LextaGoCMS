import { isLeadSource, isLeadStage, type Lead } from "../../domain/lead/Lead";
import type { LeadRepository } from "../../domain/lead/LeadRepository";

export class ListLeads {
  constructor(private readonly leads: LeadRepository) {}

  execute(query: { source?: unknown; stage?: unknown } = {}): Promise<Lead[]> {
    return this.leads.findMany({
      source: isLeadSource(query.source) ? query.source : undefined,
      stage: isLeadStage(query.stage) ? query.stage : undefined,
    });
  }
}
