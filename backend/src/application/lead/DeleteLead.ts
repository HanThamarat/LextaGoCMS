import type { LeadRepository } from "../../domain/lead/LeadRepository";
import { NotFoundError } from "../../domain/shared/DomainError";

export class DeleteLead {
  constructor(private readonly leads: LeadRepository) {}

  async execute(id: string): Promise<void> {
    if (!(await this.leads.delete(id))) throw new NotFoundError("Lead not found.", "lead_not_found");
  }
}
