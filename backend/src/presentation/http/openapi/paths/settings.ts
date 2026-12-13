import type { OpenAPIV3 as O } from "openapi-types";
import { errors, jsonBody, jsonResponse, secured } from "../helpers";

const TAG = ["Settings"];

const notifications: O.SchemaObject = {
  type: "object",
  properties: {
    leadRecipients: { type: "array", items: { type: "string", format: "email" }, description: "Emailed for every new brief. Empty = nobody." },
    taskAssignedEnabled: { type: "boolean", description: "Email the assignee when a task is assigned to them." },
  },
};

export const settingsPaths: Record<string, O.PathItemObject> = {
  "/api/settings/notifications": {
    get: {
      tags: TAG,
      summary: "Email notification settings",
      ...secured("settings:manage"),
      responses: { "200": jsonResponse("Settings", { type: "object", properties: { notifications } }), ...errors(401, 403) },
    },
    patch: {
      tags: TAG,
      summary: "Change email notification settings",
      description:
        "Send only what changes. Recipients are lower-cased and de-duplicated (max 10). Error codes: `invalid_recipients`, `invalid_email`, `too_many_recipients`, `invalid_toggle`.",
      ...secured("settings:manage"),
      requestBody: jsonBody(notifications),
      responses: { "200": jsonResponse("Updated settings", { type: "object", properties: { notifications } }), ...errors(400, 401, 403) },
    },
  },
};
