import type { OpenAPIV3 as O } from "openapi-types";
import { errors, jsonBody, jsonResponse, noContent, publicOp, ref, secured } from "../helpers";

const TAG = ["Auth"];

export const authPaths: Record<string, O.PathItemObject> = {
  "/api/auth/login": {
    post: {
      tags: TAG,
      summary: "Sign in",
      description: "Sets the `lextago.sid` cookie. 5 wrong passwords lock the account for 15 minutes (423).",
      ...publicOp,
      requestBody: jsonBody({
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", format: "password" },
          remember: { type: "boolean", description: "30-day cookie instead of a browser-session cookie" },
        },
      }),
      responses: { "200": jsonResponse("Signed in", ref("Session")), ...errors(400, 401, 423) },
    },
  },
  "/api/auth/logout": {
    post: { tags: TAG, summary: "Sign out", ...publicOp, responses: { "204": noContent("Signed out") } },
  },
  "/api/auth/me": {
    get: {
      tags: TAG,
      summary: "Current user + permissions",
      ...secured(),
      responses: { "200": jsonResponse("The signed-in user", ref("Session")), ...errors(401) },
    },
  },
  "/api/auth/forgot-password": {
    post: {
      tags: TAG,
      summary: "Request a password-reset link",
      description: "Always 202, whether or not the email exists (no account enumeration).",
      ...publicOp,
      requestBody: jsonBody({
        type: "object",
        required: ["email"],
        properties: { email: { type: "string", format: "email" }, locale: { type: "string", enum: ["en", "th", "ru"] } },
      }),
      responses: { "202": jsonResponse("Accepted", ref("Ok")), ...errors(400) },
    },
  },
  "/api/auth/reset-password": {
    post: {
      tags: TAG,
      summary: "Set a new password from a reset link",
      description: "Single-use token, valid 30 minutes. Unlocks the account and signs out every session.",
      ...publicOp,
      requestBody: jsonBody({
        type: "object",
        required: ["token", "password"],
        properties: { token: { type: "string" }, password: { type: "string", format: "password", minLength: 8, maxLength: 128 } },
      }),
      responses: { "200": jsonResponse("Password changed", ref("Ok")), ...errors(400) },
    },
  },
  "/api/auth/invite": {
    get: {
      tags: TAG,
      summary: "Check a team-invite link",
      description: "Tells the accept-invite page who the invite is for. Invalid, used, revoked or expired → 400 `invalid_invite_token`.",
      ...publicOp,
      parameters: [{ name: "token", in: "query", required: true, schema: { type: "string" } }],
      responses: {
        "200": jsonResponse("Valid invite", {
          type: "object",
          properties: {
            email: { type: "string", format: "email" },
            role: ref("AssignableRole"),
            invitedByName: { type: "string" },
            expiresAt: { type: "string", format: "date-time" },
          },
        }),
        ...errors(400),
      },
    },
  },
  "/api/auth/accept-invite": {
    post: {
      tags: TAG,
      summary: "Accept a team invite",
      description: "Creates the account with the invited role/scope and signs the new member in (sets the session cookie). Single use.",
      ...publicOp,
      requestBody: jsonBody({
        type: "object",
        required: ["token", "name", "password"],
        properties: {
          token: { type: "string" },
          name: { type: "string", maxLength: 120 },
          password: { type: "string", format: "password", minLength: 8, maxLength: 128 },
        },
      }),
      responses: { "201": jsonResponse("Account created and signed in", ref("Session")), ...errors(400, 409) },
    },
  },
};
