import cors from "cors";
import express from "express";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import { env } from "../../config/env";
import type { Container } from "../../container";
import { openApiDocument } from "./openapi";
import { sessionMiddleware } from "./auth/session";
import { requireAuth } from "./middlewares/auth";
import { errorHandler, notFound } from "./middlewares/errorHandler";
import { authRoutes } from "./routes/authRoutes";
import { dashboardRoutes } from "./routes/dashboardRoutes";
import { leadRoutes } from "./routes/leadRoutes";
import { teamRoutes } from "./routes/teamRoutes";
import { clientRoutes } from "./routes/clientRoutes";
import { postRoutes } from "./routes/postRoutes";
import { workRoutes } from "./routes/workRoutes";
import { settingsRoutes } from "./routes/settingsRoutes";
import { projectRoutes } from "./routes/projectRoutes";

export function createApp(container: Container) {
  const app = express();
  if (env.isProduction) app.set("trust proxy", 1); // secure cookies behind a TLS proxy

  // Request log: concise in dev, Apache "combined" in production. Health checks are skipped (Docker polls every 10 s).
  app.use(morgan(env.isProduction ? "combined" : "dev", { skip: (req) => req.url === "/api/health" }));
  app.use(cors({ origin: env.corsOrigins, credentials: true }));
  app.use(express.json({ limit: "20kb" }));
  app.use(sessionMiddleware(container.sessionStore));
  app.use(container.passport.initialize());
  app.use(container.passport.session());

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, db: container.dataSource.isInitialized });
  });
  // API docs — open in dev; in production only for signed-in users.
  const docsGuard = env.isProduction ? [requireAuth] : [];
  app.get("/api/docs.json", ...docsGuard, (_req, res) => void res.json(openApiDocument));
  app.use("/api/docs", ...docsGuard, swaggerUi.serve, swaggerUi.setup(openApiDocument, { customSiteTitle: "Lextago API", swaggerOptions: { persistAuthorization: true } }));

  app.use("/api/auth", authRoutes(container.controllers.auth, container.passport));
  app.use("/api/leads", leadRoutes(container.controllers.lead));
  app.use("/api/projects", projectRoutes(container.controllers.project));
  app.use("/api/posts", postRoutes(container.controllers.post));
  app.use("/api/clients", clientRoutes(container.controllers.client));
  app.use("/api/work", workRoutes(container.controllers.work));
  app.use("/api/settings", settingsRoutes(container.controllers.settings));
  app.use("/api/team", teamRoutes(container.controllers.team));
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
