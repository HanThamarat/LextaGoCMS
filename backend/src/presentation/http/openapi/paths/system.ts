import type { OpenAPIV3 as O } from "openapi-types";
import { jsonResponse, publicOp, ref } from "../helpers";

export const systemPaths: Record<string, O.PathItemObject> = {
  "/api/health": {
    get: {
      tags: ["System"],
      summary: "Health check",
      ...publicOp, // public
      responses: { "200": jsonResponse("Service is up", ref("Health")) },
    },
  },
};
