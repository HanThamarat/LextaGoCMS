import type { Lead } from "../../domain/lead/Lead";
import type { LeadRepository } from "../../domain/lead/LeadRepository";
import { NotFoundError } from "../../domain/shared/DomainError";
import { parseLeadFields } from "./leadInput";

/** Edit drawer — partial update of the lead's details (stage moves go through MoveLeadStage). */
export class UpdateLead {
  constructor(private readonly leads: LeadRepository) {}

  async execute(id: string, input: Record<string, unknown>): Promise<Lead> {
    const lead = await this.leads.update(id, parseLeadFields(input, true));
    if (!lead) throw new NotFoundError("Lead not found.", "lead_not_found");
    return lead;
  }
}
