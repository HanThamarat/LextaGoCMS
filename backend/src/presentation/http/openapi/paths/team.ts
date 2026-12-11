import type { OpenAPIV3 as O } from "openapi-types";
import { ASSIGNABLE_ROLES, USER_STATUSES } from "../../../../domain/user/User";
import { errors, idParam, jsonBody, jsonResponse, noContent, ref, secured } from "../helpers";

const TAG = ["Team & Roles"];

export const teamPaths: Record<string, O.PathItemObject> = {
  "/api/team/members": {
    get: {
      tags: TAG,
      summary: "List members",
      description: "Oldest first. Also returns seat usage (\"4 of 10\").",
      ...secured("team:view"),
      parameters: [{ name: "search", in: "query", description: "Matches name or email", schema: { type: "string" } }],
      responses: {
        "200": jsonResponse("Members", {
          type: "object",
          properties: { members: { type: "array", items: ref("Member") }, seats: ref("Seats") },
        }),
        ...errors(401, 403),
      },
    },
  },
  "/api/team/members/{id}": {
    patch: {
      tags: TAG,
      summary: "Change a member's role, scope or status",
      description:
        "Send only what changes. The owner and yourself can't be changed. Disabling signs the member out everywhere. " +
        "Changing role away from editor resets `scope`. Error codes: `owner_locked`, `cannot_edit_self`, `owner_not_assignable`, `invalid_role`, `scope_editor_only`, `invalid_scope`, `scope_empty`, `invalid_status`, `seats_full`, `member_not_found`.",
      ...secured("team:manage"),
      parameters: [idParam()],
      requestBody: jsonBody({
        type: "object",
        properties: {
          role: { type: "string", enum: [...ASSIGNABLE_ROLES] },
          scope: ref("Scope"),
          status: { type: "string", enum: [...USER_STATUSES] },
        },
      }),
      responses: {
        "200": jsonResponse("Updated member", { type: "object", properties: { member: ref("Member") } }),
        ...errors(400, 401, 403, 404, 409),
      },
    },
    delete: {
      tags: TAG,
      summary: "Remove a member",
      description: "Deletes the account for good (use `status: disabled` to keep it). The owner and yourself can't be removed.",
      ...secured("team:manage"),
      parameters: [idParam()],
      responses: { "204": noContent("Removed"), ...errors(401, 403, 404) },
    },
  },
  "/api/team/invites": {
    get: {
      tags: TAG,
      summary: "List open invites",
      description: "Not accepted, not revoked. Lapsed ones come back with `status: expired` so they can be resent.",
      ...secured("team:view"),
      responses: {
        "200": jsonResponse("Invites", { type: "object", properties: { invites: { type: "array", items: ref("Invite") } } }),
        ...errors(401, 403),
      },
    },
    post: {
      tags: TAG,
      summary: "Invite a member",
      description:
        "Sends a link valid for 7 days (logged to the console until a mail adapter exists). Error codes: `invalid_email`, `owner_not_assignable`, `invalid_role`, `scope_editor_only`, `invalid_scope`, `scope_empty`, `member_exists`, `invite_exists`, `seats_full`.",
      ...secured("team:manage"),
      requestBody: jsonBody({
        type: "object",
        required: ["email", "role"],
        properties: {
          email: { type: "string", format: "email" },
          role: { type: "string", enum: [...ASSIGNABLE_ROLES] },
          scope: { ...ref("Scope"), description: "Editors only — \"Editor can access\" chips" },
          locale: { type: "string", enum: ["en", "th", "ru"], description: "Language of the invite page" },
        },
      }),
      responses: {
        "201": jsonResponse("Invite created", { type: "object", properties: { invite: ref("Invite") } }),
        ...errors(400, 401, 403, 409),
      },
    },
  },
  "/api/team/invites/{id}/resend": {
    post: {
      tags: TAG,
      summary: "Resend an invite",
      description: "New link and a fresh 7 days; the old link stops working.",
      ...secured("team:manage"),
      parameters: [idParam()],
      responses: {
        "200": jsonResponse("Renewed invite", { type: "object", properties: { invite: ref("Invite") } }),
        ...errors(401, 403, 404),
      },
    },
  },
  "/api/team/invites/{id}": {
    delete: {
      tags: TAG,
      summary: "Revoke an invite",
      ...secured("team:manage"),
      parameters: [idParam()],
      responses: { "204": noContent("Revoked"), ...errors(401, 403, 404) },
    },
  },
  "/api/team/roles": {
    get: {
      tags: TAG,
      summary: "Roles & permissions matrix",
      description: "Read-only. The matrix lives in `domain/user/permissions.ts`.",
      ...secured("team:view"),
      responses: { "200": jsonResponse("Matrix", ref("RolesMatrix")), ...errors(401, 403) },
    },
  },
  "/api/team/activity": {
    get: {
      tags: TAG,
      summary: "Team activity log",
      description: "Team events only (no sign-ins), newest first.",
      ...secured("team:view"),
      parameters: [
        { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 50 } },
        { name: "offset", in: "query", schema: { type: "integer", minimum: 0, default: 0 } },
      ],
      responses: {
        "200": jsonResponse("Activity", {
          type: "object",
          properties: { items: { type: "array", items: ref("TeamActivity") }, total: { type: "integer" } },
        }),
        ...errors(401, 403),
      },
    },
  },
};
