import { Router } from "express";
import type { WorkController } from "../controllers/WorkController";
import { requirePermission } from "../middlewares/auth";

/** Project workspace — `work` permission area (owner/admin/editor manage, viewer reads). */
export function workRoutes(controller: WorkController): Router {
  const router = Router();
  const view = requirePermission("work", "view");
  const manage = requirePermission("work", "manage");

  router.get("/people", view, controller.assignees);
  router.get("/projects", view, controller.listProjects);
  router.post("/projects", manage, controller.createProject);
  router.get("/projects/:id", view, controller.getProject);
  router.patch("/projects/:id", manage, controller.updateProject);
  router.delete("/projects/:id", manage, controller.deleteProject);
  router.post("/projects/:id/tasks", manage, controller.createTask);

  router.get("/tasks", view, controller.listTasks);
  router.patch("/tasks/:id", manage, controller.updateTask);
  router.patch("/tasks/:id/move", manage, controller.moveTask);
  router.delete("/tasks/:id", manage, controller.deleteTask);
  return router;
}
