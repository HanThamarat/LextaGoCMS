import { TEAM_POLICY, type InviteRepository } from "../../domain/team/Invite";
import { ConflictError, ValidationError } from "../../domain/shared/DomainError";
import { isScopableArea, SCOPABLE_ROLE, type Area } from "../../domain/user/permissions";
import type { UserRole } from "../../domain/user/User";
import type { UserRepository } from "../../domain/user/UserRepository";

/**
 * Validates a per-member scope. `undefined` = not provided, `null` = reset to the role default.
 * Only editors can be scoped, only to content areas, and at least one area is needed.
 */
export function parseScope(value: unknown, role: UserRole): Area[] | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (role !== SCOPABLE_ROLE) throw new ValidationError("Only editors can have a custom scope.", "scope_editor_only");
  if (!Array.isArray(value) || !value.every(isScopableArea)) {
    throw new ValidationError("Scope has an unknown area.", "invalid_scope");
  }
  const unique = [...new Set(value)] as Area[];
  if (unique.length === 0) throw new ValidationError("Pick at least one area.", "scope_empty");
  return unique;
}

/** Seats = active members + pending (not expired) invites. */
export async function seatUsage(users: UserRepository, invites: InviteRepository, now: Date) {
  const [members, pending] = await Promise.all([users.countActive(), invites.countPending(now)]);
  return { used: members, pending, max: TEAM_POLICY.maxSeats };
}

export function assertSeatFree(seats: { used: number; pending: number; max: number }): void {
  if (seats.used + seats.pending >= seats.max) {
    throw new ConflictError(`All ${seats.max} seats are taken.`, "seats_full");
  }
}
