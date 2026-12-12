import { Router } from "express";
import type { LeadController } from "../controllers/LeadController";
import { requirePermission } from "../middlewares/auth";

export function leadRoutes(controller: LeadController): Router {
  const router = Router();
  router.post("/", controller.create); // public — landing page brief form
  router.get("/", requirePermission("leads", "view"), controller.list);
  router.post("/manual", requirePermission("leads", "manage"), controller.add);
  router.patch("/:id", requirePermission("leads", "manage"), controller.update);
  router.delete("/:id", requirePermission("leads", "manage"), controller.remove);
  router.patch("/:id/stage", requirePermission("leads", "manage"), controller.moveStage);
  return router;
}
