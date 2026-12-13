import "reflect-metadata";
import { DataSource } from "typeorm";
import { env } from "../../config/env";
import { InviteSchema } from "./schemas/InviteSchema";
import { TeamActivitySchema } from "./schemas/TeamActivitySchema";
import { LeadSchema } from "./schemas/LeadSchema";
import { ClientSchema } from "./schemas/ClientSchema";
import { PostSchema } from "./schemas/PostSchema";
import { ProjectSchema } from "./schemas/ProjectSchema";
import { PasswordResetSchema } from "./schemas/PasswordResetSchema";
import { UserSchema } from "./schemas/UserSchema";
import { WorkProjectSchema, WorkTaskSchema } from "./schemas/WorkSchema";
import { NotificationSettingsSchema } from "./schemas/NotificationSettingsSchema";
import path from "node:path";

/** Single DataSource — used by the app and by the TypeORM CLI (`npm run migration:*`). */
export const AppDataSource = new DataSource({
  type: "postgres",
  url: env.databaseUrl,
  entities: [LeadSchema, UserSchema, PasswordResetSchema, ProjectSchema, PostSchema, ClientSchema, InviteSchema, TeamActivitySchema, WorkProjectSchema, WorkTaskSchema, NotificationSettingsSchema],
  migrations: [path.join(__dirname, "migrations", "*.{ts,js}")], // new files are picked up automatically
  synchronize: false, // schema changes go through migrations only
  migrationsRun: true, // apply pending migrations on boot
  logging: env.dbLogging,
});
