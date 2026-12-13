import { Router } from "express";
import type { SettingsController } from "../controllers/SettingsController";
import { requirePermission } from "../middlewares/auth";

export function settingsRoutes(controller: SettingsController): Router {
  const router = Router();
  const manage = requirePermission("settings", "manage"); // owner only (permissions.ts)
  router.get("/notifications", manage, controller.getNotifications);
  router.patch("/notifications", manage, controller.updateNotifications);
  return router;
}
