import connectPgSimple from "connect-pg-simple";
import session from "express-session";
import { Pool } from "pg";

/** Postgres-backed express-session store. Table `sessions` is created by the AddAuth migration. */
export function createSessionStore(databaseUrl: string): session.Store {
  const PgStore = connectPgSimple(session);
  return new PgStore({
    pool: new Pool({ connectionString: databaseUrl, max: 5 }),
    tableName: "sessions",
    createTableIfMissing: false,
    pruneSessionInterval: 60 * 15, // seconds
  });
}
