import "dotenv/config";
import path from "node:path";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

const nodeEnv = process.env.NODE_ENV ?? "development";

/**
 * Upload storage. `r2` (Cloudflare R2) when STORAGE_DRIVER=r2, or when unset and R2_BUCKET is set;
 * otherwise `local` (dev only — files on the `uploads` volume).
 */
const storageDriver = (process.env.STORAGE_DRIVER ?? (process.env.R2_BUCKET ? "r2" : "local")) as "r2" | "local";
if (storageDriver !== "r2" && storageDriver !== "local") {
  throw new Error(`STORAGE_DRIVER must be "r2" or "local", got "${storageDriver}"`);
}
const r2 =
  storageDriver === "r2"
    ? {
        accountId: required("R2_ACCOUNT_ID"),
        accessKeyId: required("R2_ACCESS_KEY_ID"),
        secretAccessKey: required("R2_SECRET_ACCESS_KEY"),
        bucket: required("R2_BUCKET"),
        publicUrl: required("R2_PUBLIC_URL").replace(/\/$/, ""),
      }
    : null;

/** First owner, created on boot when the users table is empty. Both email and password must be set. */
const initialUser =
  process.env.INITIAL_USER_EMAIL && process.env.INITIAL_USER_PASSWORD
    ? {
        email: process.env.INITIAL_USER_EMAIL,
        password: process.env.INITIAL_USER_PASSWORD,
        name: process.env.INITIAL_USER_NAME || "Owner",
        role: process.env.INITIAL_USER_ROLE || "owner",
      }
    : null;

/** Outgoing mail. No SMTP_HOST → emails are only printed to the console (dev). */
const smtp = process.env.SMTP_HOST
  ? {
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      /** true = implicit TLS (port 465); false = STARTTLS upgrade (587). */
      secure: process.env.SMTP_SECURE === "true",
      user: process.env.SMTP_USER || null,
      pass: process.env.SMTP_PASS || null,
      from: required("MAIL_FROM"),
    }
  : null;

export const env = {
  nodeEnv,
  isProduction: nodeEnv === "production",
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: required("DATABASE_URL"),
  corsOrigins: (process.env.CORS_ORIGINS ?? "http://localhost:4001").split(",").map((o) => o.trim()),
  dbLogging: process.env.DB_LOGGING === "true",
  /** Signs the session cookie. Long random string; rotate to sign everyone out. */
  sessionSecret: required("SESSION_SECRET"),
  /** Public URL of the frontend — used to build password-reset links. */
  storageDriver,
  r2,
  initialUser,
  smtp,
  /** Where uploaded files (project covers…) are written. Docker: the `uploads` volume. */
  uploadDir: process.env.UPLOAD_DIR ?? path.resolve(process.cwd(), "uploads"),
  appUrl: (process.env.APP_URL ?? "http://localhost:4001").replace(/\/$/, ""),
} as const;
