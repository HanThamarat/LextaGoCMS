import { Router } from "express";
import { PROJECT_LIMITS } from "../../../domain/project/Project";
import type { ProjectController } from "../controllers/ProjectController";
import { requirePermission } from "../middlewares/auth";
import { singleUpload } from "../middlewares/upload";

export function projectRoutes(controller: ProjectController): Router {
  const router = Router();
  const view = requirePermission("projects", "view");
  const manage = requirePermission("projects", "manage");

  router.get("/", view, controller.list);
  router.post("/", manage, controller.create);
  router.put("/order", manage, controller.reorder); // before /:id
  router.get("/:id", view, controller.get);
  router.patch("/:id", manage, controller.update);
  router.delete("/:id", manage, controller.remove);
  router.post("/:id/cover", manage, singleUpload(PROJECT_LIMITS.coverBytes), controller.uploadCover);
  router.delete("/:id/cover", manage, controller.removeCover);
  return router;
}
