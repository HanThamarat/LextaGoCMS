import { Router } from "express";
import type { TeamController } from "../controllers/TeamController";
import { requirePermission } from "../middlewares/auth";

export function teamRoutes(controller: TeamController): Router {
  const router = Router();
  const view = requirePermission("team", "view");
  const manage = requirePermission("team", "manage");

  router.get("/members", view, controller.members);
  router.patch("/members/:id", manage, controller.updateMember);
  router.delete("/members/:id", manage, controller.removeMember);
  router.get("/invites", view, controller.invites);
  router.post("/invites", manage, controller.invite);
  router.post("/invites/:id/resend", manage, controller.resendInvite);
  router.delete("/invites/:id", manage, controller.revokeInvite);
  router.get("/roles", view, controller.roles);
  router.get("/activity", view, controller.activity);
  return router;
}
