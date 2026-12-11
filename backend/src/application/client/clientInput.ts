import { CLIENT_LIMITS as L, type Client, type ClientContent } from "../../domain/client/Client";
import { ValidationError } from "../../domain/shared/DomainError";
import { has, optionalLink, text } from "../shared/validate";

export type ClientInput = Partial<Record<keyof ClientContent, unknown>>;

/** Validates create (no `current`) or partial update (with `current`) input. */
export function parseClientInput(input: ClientInput, current?: Client): Partial<ClientContent> {
  const creating = !current;
  const out: Partial<ClientContent> = {};
  const sent = (key: keyof ClientContent) => creating || has(input, key);

  if (sent("name")) {
    out.name = text(input.name, L.name);
    if (!out.name) throw new ValidationError("Name is required.", "client_name_required");
  }
  if (sent("link")) out.link = optionalLink(input.link, L.link);
  if (sent("visible")) {
    if (input.visible === undefined && creating) out.visible = true;
    else if (typeof input.visible === "boolean") out.visible = input.visible;
    else throw new ValidationError("Visible must be true or false.", "invalid_visible");
  }
  return out;
}
