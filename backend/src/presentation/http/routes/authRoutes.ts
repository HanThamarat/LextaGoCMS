import { Router } from "express";
import type { AppPassport } from "../auth/passport";
import type { AuthController } from "../controllers/AuthController";
import { requireAuth } from "../middlewares/auth";

export function authRoutes(controller: AuthController, passport: AppPassport): Router {
  const router = Router();
  router.post("/login", passport.authenticate("local", { failWithError: true }), controller.login);
  router.post("/logout", controller.logout);
  router.get("/me", requireAuth, controller.me);
  router.post("/forgot-password", controller.forgotPassword);
  router.post("/reset-password", controller.reset);
  router.get("/invite", controller.invite); // public — validates an invite link
  router.post("/accept-invite", controller.accept); // public — the invite token is the credential
  return router;
}
