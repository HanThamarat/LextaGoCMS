import type { OpenAPIV3 as O } from "openapi-types";
import { LEAD_SOURCES, LEAD_STAGES } from "../../../../domain/lead/Lead";
import { errors, idParam, jsonBody, jsonResponse, noContent, publicOp, ref, secured } from "../helpers";

const TAG = ["Leads"];

export const leadPaths: Record<string, O.PathItemObject> = {
  "/api/leads": {
    post: {
      tags: TAG,
      summary: "Submit a brief",
      description: "The website's \"Quick brief\" form.",
      ...publicOp, // public
      requestBody: jsonBody({
        type: "object",
        required: ["name", "email", "scope"],
        properties: {
          name: { type: "string" },
          email: { type: "string", format: "email" },
          scope: { type: "string", description: "Project scope" },
          source: { type: "string", enum: [...LEAD_SOURCES], default: "website" },
        },
      }),
      responses: {
        "201": jsonResponse("Created", {
          type: "object",
          properties: { lead: { type: "object", properties: { id: { type: "string", format: "uuid" }, created_at: { type: "string", format: "date-time" } } } },
        }),
        ...errors(400),
      },
    },
    get: {
      tags: TAG,
      summary: "List leads",
      ...secured("leads:view"),
      parameters: [
        { name: "source", in: "query", schema: { type: "string", enum: [...LEAD_SOURCES] } },
        { name: "stage", in: "query", schema: { type: "string", enum: [...LEAD_STAGES] } },
      ],
      responses: {
        "200": jsonResponse("Leads in board order (stage, then position), filtered by whichever params are valid, plus the pipeline summary for the same filter", {
          type: "object",
          properties: {
            leads: { type: "array", items: ref("Lead") },
            summary: {
              type: "object",
              properties: {
                pipelineValue: { type: "integer", description: "THB — open leads (new, contacted, proposal_sent)" },
                winRate: { type: "integer", nullable: true, description: "won ÷ (won + lost), percent; null until a lead is closed" },
              },
            },
          },
        }),
        ...errors(401, 403),
      },
    },
  },
  "/api/leads/manual": {
    post: {
      tags: TAG,
      summary: "Add a lead by hand",
      ...secured("leads:manage"),
      requestBody: jsonBody({
        type: "object",
        required: ["name", "email", "scope"],
        properties: { ...{
                name: { type: "string" },
                email: { type: "string", format: "email" },
                scope: { type: "string" },
                source: { type: "string", enum: [...LEAD_SOURCES] },
                budget: { type: "integer", nullable: true, description: "THB" },
                notes: { type: "string", nullable: true },
              }, stage: { type: "string", enum: [...LEAD_STAGES], default: "new" } },
      }),
      responses: { "201": jsonResponse("Created", { type: "object", properties: { lead: ref("Lead") } }), ...errors(400, 401, 403) },
    },
  },
  "/api/leads/{id}": {
    patch: {
      tags: TAG,
      summary: "Edit a lead (partial; stage moves use /stage)",
      ...secured("leads:manage"),
      parameters: [idParam()],
      requestBody: jsonBody({ type: "object", properties: {
          name: { type: "string" },
          email: { type: "string", format: "email" },
          scope: { type: "string" },
          source: { type: "string", enum: [...LEAD_SOURCES] },
          budget: { type: "integer", nullable: true, description: "THB" },
          notes: { type: "string", nullable: true },
        } }),
      responses: { "200": jsonResponse("Updated lead", { type: "object", properties: { lead: ref("Lead") } }), ...errors(400, 401, 403, 404) },
    },
    delete: {
      tags: TAG,
      summary: "Delete a lead",
      ...secured("leads:manage"),
      parameters: [idParam()],
      responses: { "204": noContent("Deleted"), ...errors(401, 403, 404) },
    },
  },
  "/api/leads/{id}/stage": {
    patch: {
      tags: TAG,
      summary: "Move a lead to a pipeline column / position",
      ...secured("leads:manage"),
      parameters: [idParam()],
      requestBody: jsonBody({
        type: "object",
        required: ["stage"],
        properties: {
          stage: { type: "string", enum: [...LEAD_STAGES] },
          index: { type: "integer", minimum: 0, description: "Drop position inside the column (default 0 = top)" },
        },
      }),
      responses: {
        "200": jsonResponse("Updated lead", { type: "object", properties: { lead: ref("Lead") } }),
        ...errors(400, 401, 403, 404),
      },
    },
  },
};
