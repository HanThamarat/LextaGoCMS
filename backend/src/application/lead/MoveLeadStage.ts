import { isLeadStage, type Lead } from "../../domain/lead/Lead";
import type { LeadRepository } from "../../domain/lead/LeadRepository";
import { NotFoundError, ValidationError } from "../../domain/shared/DomainError";

/** Drag a lead card to a Kanban column; `index` = drop position inside it (default: top). */
export class MoveLeadStage {
  constructor(private readonly leads: LeadRepository) {}

  async execute(id: string, stage: unknown, index?: unknown): Promise<Lead> {
    if (!isLeadStage(stage)) throw new ValidationError("Unknown pipeline stage.", "invalid_stage");
    if (index !== undefined && !(typeof index === "number" && Number.isInteger(index) && index >= 0)) {
      throw new ValidationError("Position must be a whole number ≥ 0.", "invalid_position");
    }
    if (!(await this.leads.findById(id))) throw new NotFoundError("Lead not found.", "lead_not_found");

    const ids = (await this.leads.findIdsByStage(stage)).filter((x) => x !== id);
    ids.splice(Math.min((index as number | undefined) ?? 0, ids.length), 0, id);
    await this.leads.placeInStage(stage, ids);

    const lead = await this.leads.findById(id);
    if (!lead) throw new NotFoundError("Lead not found.", "lead_not_found");
    return lead;
  }
}
