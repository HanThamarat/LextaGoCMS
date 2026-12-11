import type { OpenAPIV3 as O } from "openapi-types";
import { errors, jsonResponse, ref, secured } from "../helpers";

export const dashboardPaths: Record<string, O.PathItemObject> = {
  "/api/dashboard": {
    get: {
      tags: ["Dashboard"],
      summary: "Dashboard numbers",
      description: "Lead totals + change vs the previous range, sources, a daily series (Bangkok days). Visitors and Fastwork orders aren't tracked yet.",
      ...secured("dashboard:view"),
      parameters: [{ name: "days", in: "query", schema: { type: "integer", enum: [7, 30, 90], default: 30 } }],
      responses: { "200": jsonResponse("Dashboard", ref("Dashboard")), ...errors(401, 403) },
    },
  },
};
