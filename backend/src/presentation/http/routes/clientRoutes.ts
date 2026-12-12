import { Router } from "express";
import { CLIENT_LIMITS } from "../../../domain/client/Client";
import type { ClientController } from "../controllers/ClientController";
import { requirePermission } from "../middlewares/auth";
import { singleUpload } from "../middlewares/upload";

/** Clients share the `projects` permission area (portfolio content: owner/admin/editor manage, viewer reads). */
export function clientRoutes(controller: ClientController): Router {
  const router = Router();
  const view = requirePermission("projects", "view");
  const manage = requirePermission("projects", "manage");

  router.get("/", view, controller.list);
  router.post("/", manage, controller.create);
  router.put("/order", manage, controller.reorder); // before /:id
  router.patch("/:id", manage, controller.update);
  router.delete("/:id", manage, controller.remove);
  router.post("/:id/logo", manage, singleUpload(CLIENT_LIMITS.logoBytes), controller.uploadLogo);
  router.delete("/:id/logo", manage, controller.removeLogo);
  return router;
}
