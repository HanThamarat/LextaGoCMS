import { isLeadSource, isLeadStage, summarize, type Lead, type PipelineSummary } from "../../domain/lead/Lead";
import type { LeadRepository } from "../../domain/lead/LeadRepository";

export class ListLeads {
  constructor(private readonly leads: LeadRepository) {}

  /** Board order. The summary follows the same filter (so the source chips re-scope it). */
  async execute(query: { source?: unknown; stage?: unknown } = {}): Promise<{ leads: Lead[]; summary: PipelineSummary }> {
    const leads = await this.leads.findMany({
      source: isLeadSource(query.source) ? query.source : undefined,
      stage: isLeadStage(query.stage) ? query.stage : undefined,
    });
    return { leads, summary: summarize(leads) };
  }
}
