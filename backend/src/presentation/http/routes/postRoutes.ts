import { Router } from "express";
import { POST_LIMITS } from "../../../domain/post/Post";
import type { PostController } from "../controllers/PostController";
import { requirePermission } from "../middlewares/auth";
import { singleUpload } from "../middlewares/upload";

export function postRoutes(controller: PostController): Router {
  const router = Router();
  const view = requirePermission("blog", "view");
  const manage = requirePermission("blog", "manage");

  router.get("/", view, controller.list);
  router.post("/", manage, controller.create);
  router.post("/images", manage, singleUpload(POST_LIMITS.imageBytes), controller.uploadImage); // before /:id
  router.get("/:id", view, controller.get);
  router.patch("/:id", manage, controller.update);
  router.delete("/:id", manage, controller.remove);
  router.post("/:id/cover", manage, singleUpload(POST_LIMITS.imageBytes), controller.uploadCover);
  router.delete("/:id/cover", manage, controller.removeCover);
  return router;
}
