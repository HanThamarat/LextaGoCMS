import { Router } from "express";
import type { DashboardController } from "../controllers/DashboardController";
import { requirePermission } from "../middlewares/auth";

export function dashboardRoutes(controller: DashboardController): Router {
  const router = Router();
  router.get("/", requirePermission("dashboard", "view"), controller.get);
  return router;
}
