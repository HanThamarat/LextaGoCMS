import type { RequestHandler } from "express";
import { ForbiddenError, UnauthorizedError } from "../../../domain/shared/DomainError";
import { can, type Access, type Area } from "../../../domain/user/permissions";

export const requireAuth: RequestHandler = (req, _res, next) => {
  if (!req.isAuthenticated()) throw new UnauthorizedError("Please sign in.", "unauthenticated");
  next();
};

/** Guard a route by the Team & Roles matrix, e.g. `requirePermission("leads", "manage")`. */
export function requirePermission(area: Area, access: Access): RequestHandler {
  return (req, _res, next) => {
    if (!req.isAuthenticated()) throw new UnauthorizedError("Please sign in.", "unauthenticated");
    if (!can(req.user.role, area, access)) {
      throw new ForbiddenError("Your role can't do this.", "forbidden");
    }
    next();
  };
}
