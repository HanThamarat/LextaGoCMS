import type { ErrorRequestHandler, RequestHandler } from "express";
import { MulterError } from "multer";
import {
  AccountLockedError,
  ConflictError,
  DomainError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "../../../domain/shared/DomainError";

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: "Not found.", code: "not_found" });
};

const STATUS: Array<[new (...args: never[]) => DomainError, number]> = [
  [ValidationError, 400],
  [UnauthorizedError, 401],
  [ForbiddenError, 403],
  [NotFoundError, 404],
  [ConflictError, 409],
  [AccountLockedError, 423],
];

/**
 * Maps domain errors to HTTP status codes; anything else is a 500.
 * Body: `{ error, code }` — the frontend translates by `code`.
 */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AccountLockedError) {
    res.status(423).json({ error: err.message, code: err.code, lockedUntil: err.lockedUntil.toISOString() });
    return;
  }
  if (err instanceof DomainError) {
    const status = STATUS.find(([Type]) => err instanceof Type)?.[1] ?? 400;
    res.status(status).json({ error: err.message, code: err.code ?? "error" });
    return;
  }
  // passport-local with failWithError: email/password field missing
  if (err?.name === "AuthenticationError") {
    res.status(400).json({ error: "Email and password are required.", code: "credentials_required" });
    return;
  }
  if (err instanceof MulterError) {
    const tooLarge = err.code === "LIMIT_FILE_SIZE";
    res
      .status(tooLarge ? 413 : 400)
      .json({ error: tooLarge ? "The file is too large." : "Bad upload.", code: tooLarge ? "file_too_large" : "bad_upload" });
    return;
  }
  // Postgres invalid uuid etc.
  if (err?.code === "22P02") {
    res.status(400).json({ error: "Invalid id.", code: "invalid_id" });
    return;
  }
  // body-parser: malformed JSON / too large
  if (typeof err?.status === "number" && err.status < 500) {
    res.status(err.status).json({ error: "Bad request.", code: "bad_request" });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again.", code: "server_error" });
};
