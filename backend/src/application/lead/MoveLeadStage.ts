import { isLeadStage, type Lead } from "../../domain/lead/Lead";
import type { LeadRepository } from "../../domain/lead/LeadRepository";
import { NotFoundError, ValidationError } from "../../domain/shared/DomainError";

/** Drag a lead card to another Kanban column. */
export class MoveLeadStage {
  constructor(private readonly leads: LeadRepository) {}

  async execute(id: string, stage: unknown): Promise<Lead> {
    if (!isLeadStage(stage)) throw new ValidationError("Unknown pipeline stage.");
    const lead = await this.leads.updateStage(id, stage);
    if (!lead) throw new NotFoundError("Lead not found.");
    return lead;
  }
}
