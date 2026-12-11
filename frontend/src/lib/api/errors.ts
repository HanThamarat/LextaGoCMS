import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { SerializedError } from "@reduxjs/toolkit";

/** Backend error body: `{ error, code, lockedUntil? }` (backend errorHandler). */
export interface ApiErrorBody {
  error?: string;
  code?: string;
  lockedUntil?: string;
}

export interface ApiError {
  status: number | null;
  /** Stable key to translate — `network_error` when the request never reached the API. */
  code: string;
  lockedUntil?: string;
}

/** Normalise an RTK Query error. Translate `code` via the dictionary; never show the raw `error` text. */
export function toApiError(err: FetchBaseQueryError | SerializedError | undefined | unknown): ApiError {
  if (err && typeof err === "object" && "status" in err) {
    const e = err as FetchBaseQueryError;
    if (typeof e.status === "number") {
      const body = (e.data ?? {}) as ApiErrorBody;
      return { status: e.status, code: body.code ?? (e.status >= 500 ? "server_error" : "unknown"), lockedUntil: body.lockedUntil };
    }
    return { status: null, code: "network_error" };
  }
  return { status: null, code: "unknown" };
}

/** Look up a translated message for an error code, falling back to `unknown`. */
export function errorMessage<T extends { unknown: string }>(messages: T, code: string): string {
  return (messages as Record<string, string>)[code] ?? messages.unknown;
}
