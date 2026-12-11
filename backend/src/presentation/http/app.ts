import cors from "cors";
import express from "express";
import { env } from "../../config/env";
import type { Container } from "../../container";
import { sessionMiddleware } from "./auth/session";
import { errorHandler, notFound } from "./middlewares/errorHandler";
import { authRoutes } from "./routes/authRoutes";
import { dashboardRoutes } from "./routes/dashboardRoutes";
import { leadRoutes } from "./routes/leadRoutes";
import { projectRoutes } from "./routes/projectRoutes";

export function createApp(container: Container) {
  const app = express();
  if (env.isProduction) app.set("trust proxy", 1); // secure cookies behind a TLS proxy

  app.use(cors({ origin: env.corsOrigins, credentials: true }));
  app.use(express.json({ limit: "20kb" }));
  app.use(sessionMiddleware(container.sessionStore));
  app.use(container.passport.initialize());
  app.use(container.passport.session());

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, db: container.dataSource.isInitialized });
  });
  app.use("/api/auth", authRoutes(container.controllers.auth, container.passport));
  app.use("/api/leads", leadRoutes(container.controllers.lead));
  app.use("/api/projects", projectRoutes(container.controllers.project));
  app.use("/api/dashboard", dashboardRoutes(container.controllers.dashboard));
  // public — uploaded images (covers are shown on the site); random names, no listing
  app.use(
    "/api/uploads",
    express.static(env.uploadDir, { index: false, dotfiles: "deny", maxAge: "30d", immutable: true }),
  );

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
