import "reflect-metadata";
import { DataSource } from "typeorm";
import { env } from "../../config/env";
import { LeadSchema } from "./schemas/LeadSchema";
import { ProjectSchema } from "./schemas/ProjectSchema";
import { PasswordResetSchema } from "./schemas/PasswordResetSchema";
import { UserSchema } from "./schemas/UserSchema";
import path from "node:path";

/** Single DataSource — used by the app and by the TypeORM CLI (`npm run migration:*`). */
export const AppDataSource = new DataSource({
  type: "postgres",
  url: env.databaseUrl,
  entities: [LeadSchema, UserSchema, PasswordResetSchema, ProjectSchema],
  migrations: [path.join(__dirname, "migrations", "*.{ts,js}")], // new files are picked up automatically
  synchronize: false, // schema changes go through migrations only
  migrationsRun: true, // apply pending migrations on boot
  logging: env.dbLogging,
});
