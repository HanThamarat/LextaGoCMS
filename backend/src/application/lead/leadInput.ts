import { LEAD_LIMITS, isLeadSource, type LeadPatch } from "../../domain/lead/Lead";
import { ValidationError } from "../../domain/shared/DomainError";
import { EMAIL_RE, has, text } from "../shared/validate";

/** Validates the editable lead fields. With `partial`, only the keys present are checked and returned. */
export function parseLeadFields(input: Record<string, unknown>, partial: boolean): LeadPatch {
  const out: LeadPatch = {};
  const want = (k: string) => !partial || has(input, k);

  if (want("name")) {
    out.name = text(input.name, LEAD_LIMITS.name);
    if (!out.name) throw new ValidationError("Name is required.", "lead_name_required");
  }
  if (want("email")) {
    out.email = text(input.email, LEAD_LIMITS.email);
    if (!EMAIL_RE.test(out.email)) throw new ValidationError("Please enter a valid email address.", "invalid_email");
  }
  if (want("scope")) {
    out.scope = text(input.scope, LEAD_LIMITS.scope);
    if (!out.scope) throw new ValidationError("Project scope is required.", "lead_scope_required");
  }
  if (want("source")) {
    if (!isLeadSource(input.source)) {
      if (partial || input.source !== undefined) throw new ValidationError("Unknown source.", "invalid_source");
    } else out.source = input.source;
  }
  if (has(input, "budget")) {
    const b = input.budget;
    if (b === null || b === "") out.budget = null;
    else if (typeof b === "number" && Number.isInteger(b) && b >= 0 && b <= LEAD_LIMITS.maxBudget) out.budget = b;
    else throw new ValidationError("Budget must be a whole number of baht.", "invalid_budget");
  }
  if (has(input, "notes")) out.notes = text(input.notes, LEAD_LIMITS.notes) || null;
  return out;
}
