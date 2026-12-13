import type { OpenAPIV3 as O } from "openapi-types";
import { schemas, securitySchemes } from "./components";
import { authPaths } from "./paths/auth";
import { clientPaths } from "./paths/clients";
import { dashboardPaths } from "./paths/dashboard";
import { leadPaths } from "./paths/leads";
import { postPaths } from "./paths/posts";
import { projectPaths } from "./paths/projects";
import { systemPaths } from "./paths/system";
import { settingsPaths } from "./paths/settings";
import { teamPaths } from "./paths/team";

/**
 * OpenAPI 3.0 description of the whole API (served at /api/docs and /api/docs.json).
 * Add new endpoints in `paths/<module>.ts` — every route in `routes/` should have an entry here.
 */
export const openApiDocument: O.Document = {
  openapi: "3.0.3",
  info: {
    title: "Lextago API",
    version: "1.0.0",
    description:
      "Admin API for the Lextago studio (CMS + leads). Sign in with `POST /api/auth/login` — the session cookie is then sent automatically by *Try it out*.\n\n" +
      "Errors are always `{ error, code }`; clients translate by `code`.",
  },
  servers: [{ url: "/", description: "This server" }],
  tags: [
    { name: "System" },
    { name: "Auth", description: "Sign-in, password reset, team-invite acceptance" },
    { name: "Dashboard" },
    { name: "Leads", description: "Briefs and the pipeline" },
    { name: "Projects", description: "Portfolio CMS" },
    { name: "Blog", description: "Insights / Blog articles" },
    { name: "Settings", description: "Email notification recipients (owner only)" },
    { name: "Clients", description: "\"Trusted by teams at\" logos" },
    { name: "Team & Roles", description: "Members, invites, the roles matrix and the activity log" },
  ],
  paths: { ...systemPaths, ...authPaths, ...dashboardPaths, ...leadPaths, ...projectPaths, ...postPaths, ...clientPaths, ...teamPaths, ...settingsPaths },
  components: { schemas, securitySchemes },
};
