import type { OpenAPIV3 as O } from "openapi-types";
import { PROJECT_STATUSES } from "../../../../domain/project/Project";
import { errors, idParam, jsonBody, jsonResponse, noContent, ref, secured } from "../helpers";

const TAG = ["Projects"];
const one = (description: string) =>
  jsonResponse(description, { type: "object", properties: { project: ref("Project") } });
const many = (description: string) =>
  jsonResponse(description, { type: "object", properties: { projects: { type: "array", items: ref("Project") } } });

export const projectPaths: Record<string, O.PathItemObject> = {
  "/api/projects": {
    get: {
      tags: TAG,
      summary: "List projects",
      ...secured("projects:view"),
      parameters: [{ name: "status", in: "query", schema: { type: "string", enum: [...PROJECT_STATUSES] } }],
      responses: { "200": many("Projects in display order"), ...errors(401, 403) },
    },
    post: {
      tags: TAG,
      summary: "Create a project",
      ...secured("projects:manage"),
      requestBody: jsonBody(ref("ProjectInput")),
      responses: { "201": one("Created"), ...errors(400, 401, 403, 409) },
    },
  },
  "/api/projects/order": {
    put: {
      tags: TAG,
      summary: "Reorder projects",
      description: "`ids` must contain **every** project id, in the new order.",
      ...secured("projects:manage"),
      requestBody: jsonBody({
        type: "object",
        required: ["ids"],
        properties: { ids: { type: "array", items: { type: "string", format: "uuid" } } },
      }),
      responses: { "200": many("New order"), ...errors(400, 401, 403) },
    },
  },
  "/api/projects/{id}": {
    get: {
      tags: TAG,
      summary: "Get a project",
      ...secured("projects:view"),
      parameters: [idParam()],
      responses: { "200": one("The project"), ...errors(400, 401, 403, 404) },
    },
    patch: {
      tags: TAG,
      summary: "Update a project (partial)",
      ...secured("projects:manage"),
      parameters: [idParam()],
      requestBody: jsonBody(ref("ProjectInput")),
      responses: { "200": one("Updated"), ...errors(400, 401, 403, 404, 409) },
    },
    delete: {
      tags: TAG,
      summary: "Delete a project (and its cover)",
      ...secured("projects:manage"),
      parameters: [idParam()],
      responses: { "204": noContent("Deleted"), ...errors(400, 401, 403, 404) },
    },
  },
  "/api/projects/{id}/cover": {
    post: {
      tags: TAG,
      summary: "Upload the cover image",
      description: "PNG or JPG, max 5 MB. The real type is checked from the file's magic bytes, not the filename.",
      ...secured("projects:manage"),
      parameters: [idParam()],
      requestBody: {
        required: true,
        content: {
          "multipart/form-data": {
            schema: { type: "object", required: ["file"], properties: { file: { type: "string", format: "binary" } } },
          },
        },
      },
      responses: { "200": one("Project with the new cover"), ...errors(400, 401, 403, 404, 413) },
    },
    delete: {
      tags: TAG,
      summary: "Remove the cover image",
      ...secured("projects:manage"),
      parameters: [idParam()],
      responses: { "200": one("Project without a cover"), ...errors(400, 401, 403, 404) },
    },
  },
};
