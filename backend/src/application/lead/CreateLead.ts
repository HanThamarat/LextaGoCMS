import { isLeadSource, type Lead } from "../../domain/lead/Lead";
import type { LeadRepository } from "../../domain/lead/LeadRepository";
import { ValidationError } from "../../domain/shared/DomainError";
import type { Notifier } from "../notification/Notifier";
import { EMAIL_RE, text } from "../shared/validate";

export interface CreateLeadInput {
  name?: unknown;
  email?: unknown;
  scope?: unknown;
  source?: unknown;
}

/** "Quick brief" form on the landing page. */
export class CreateLead {
  constructor(
    private readonly leads: LeadRepository,
    private readonly notifier: Notifier,
  ) {}

  async execute(input: CreateLeadInput): Promise<Lead> {
    const name = text(input.name, 120);
    const email = text(input.email, 200);
    const scope = text(input.scope, 500);
    const source = isLeadSource(input.source) ? input.source : "website";

    if (!name || !email || !scope) {
      throw new ValidationError("Name, email and project scope are required.");
    }
    if (!EMAIL_RE.test(email)) {
      throw new ValidationError("Please enter a valid email address.");
    }

    const lead = await this.leads.create({ name, email, scope, source });
    this.notifier.newLead(lead); // fire-and-forget
    return lead;
  }
}
