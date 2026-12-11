import type { OpenAPIV3 as O } from "openapi-types";

export const ref = (name: string): O.ReferenceObject => ({ $ref: `#/components/schemas/${name}` });

export const jsonBody = (schema: O.SchemaObject | O.ReferenceObject, required = true): O.RequestBodyObject => ({
  required,
  content: { "application/json": { schema } },
});

export const jsonResponse = (description: string, schema: O.SchemaObject | O.ReferenceObject): O.ResponseObject => ({
  description,
  content: { "application/json": { schema } },
});

/** Error responses — body is always `{ error, code }`; the frontend translates by `code`. */
const ERROR_DESCRIPTION: Record<number, string> = {
  400: "Validation failed",
  401: "Not signed in, or wrong credentials",
  403: "The role can't do this",
  404: "Not found",
  409: "Conflict with the current state",
  413: "File too large",
  423: "Account locked",
};

export function errors(...statuses: number[]): O.ResponsesObject {
  const out: O.ResponsesObject = {};
  for (const status of statuses) {
    out[String(status)] = {
      description: ERROR_DESCRIPTION[status] ?? "Error",
      content: { "application/json": { schema: ref(status === 423 ? "LockedError" : "Error") } },
    };
  }
  return out;
}

export const noContent = (description: string): O.ResponseObject => ({ description });

export const idParam = (description = "Id (uuid)"): O.ParameterObject => ({
  name: "id",
  in: "path",
  required: true,
  description,
  schema: { type: "string", format: "uuid" },
});

/** Operation that needs a signed-in user with this permission (`area:view|manage`). */
export const secured = (permission?: string): Pick<O.OperationObject, "security" | "description"> => ({
  security: [{ cookieAuth: [] }],
  ...(permission ? { description: `Requires permission \`${permission}\`.` } : {}),
});

export const publicOp: Pick<O.OperationObject, "security"> = { security: [] };
