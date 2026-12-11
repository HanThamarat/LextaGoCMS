import type { OpenAPIV3 as O } from "openapi-types";
import { errors, idParam, jsonBody, jsonResponse, noContent, ref, secured } from "../helpers";

const TAG = ["Clients"];
const one = (description: string) =>
  jsonResponse(description, { type: "object", properties: { client: ref("Client") } });
const many = (description: string) =>
  jsonResponse(description, { type: "object", properties: { clients: { type: "array", items: ref("Client") } } });

export const clientPaths: Record<string, O.PathItemObject> = {
  "/api/clients": {
    get: {
      tags: TAG,
      summary: "List clients",
      ...secured("projects:view"),
      responses: { "200": many("Clients in display order"), ...errors(401, 403) },
    },
    post: {
      tags: TAG,
      summary: "Add a client",
      ...secured("projects:manage"),
      requestBody: jsonBody(ref("ClientInput")),
      responses: { "201": one("Created"), ...errors(400, 401, 403) },
    },
  },
  "/api/clients/order": {
    put: {
      tags: TAG,
      summary: "Reorder clients",
      description: "`ids` must contain **every** client id, in the new order.",
      ...secured("projects:manage"),
      requestBody: jsonBody({
        type: "object",
        required: ["ids"],
        properties: { ids: { type: "array", items: { type: "string", format: "uuid" } } },
      }),
      responses: { "200": many("New order"), ...errors(400, 401, 403) },
    },
  },
  "/api/clients/{id}": {
    patch: {
      tags: TAG,
      summary: "Update a client (partial)",
      ...secured("projects:manage"),
      parameters: [idParam()],
      requestBody: jsonBody(ref("ClientInput")),
      responses: { "200": one("Updated"), ...errors(400, 401, 403, 404) },
    },
    delete: {
      tags: TAG,
      summary: "Delete a client (and its logo)",
      ...secured("projects:manage"),
      parameters: [idParam()],
      responses: { "204": noContent("Deleted"), ...errors(400, 401, 403, 404) },
    },
  },
  "/api/clients/{id}/logo": {
    post: {
      tags: TAG,
      summary: "Upload the logo",
      description: "PNG or JPG, max 2 MB. The real type is checked from the file's magic bytes, not the filename.",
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
      responses: { "200": one("Client with the new logo"), ...errors(400, 401, 403, 404, 413) },
    },
    delete: {
      tags: TAG,
      summary: "Remove the logo",
      ...secured("projects:manage"),
      parameters: [idParam()],
      responses: { "200": one("Client without a logo"), ...errors(400, 401, 403, 404) },
    },
  },
};
