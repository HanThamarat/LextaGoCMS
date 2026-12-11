import { isLeadStage, type Lead, type NewLead } from "../../domain/lead/Lead";
import type { LeadRepository } from "../../domain/lead/LeadRepository";
import { ValidationError } from "../../domain/shared/DomainError";
import { parseLeadFields } from "./leadInput";

/** "+ Add lead" in the admin pipeline (CreateLead is the public website form). */
export class AddLead {
  constructor(private readonly leads: LeadRepository) {}

  async execute(input: Record<string, unknown>): Promise<Lead> {
    const f = parseLeadFields(input, false);
    if (input.stage !== undefined && !isLeadStage(input.stage)) {
      throw new ValidationError("Unknown pipeline stage.", "invalid_stage");
    }
    return this.leads.create({ ...f, stage: input.stage as NewLead["stage"] } as NewLead);
  }
}
