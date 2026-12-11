import type { MigrationInterface, QueryRunner } from "typeorm";

/** users + password_resets + the `sessions` table used by connect-pg-simple (express-session store). */
export class AddAuth1765500000000 implements MigrationInterface {
  name = "AddAuth1765500000000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TYPE "user_role" AS ENUM ('owner', 'admin', 'editor', 'viewer')`);
    await q.query(`CREATE TYPE "user_status" AS ENUM ('active', 'disabled')`);
    await q.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" varchar(120) NOT NULL,
        "email" varchar(200) NOT NULL,
        "password_hash" varchar(255) NOT NULL,
        "role" "user_role" NOT NULL DEFAULT 'viewer',
        "status" "user_status" NOT NULL DEFAULT 'active',
        "failed_login_count" integer NOT NULL DEFAULT 0,
        "locked_until" timestamptz,
        "last_login_at" timestamptz,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_users_email" UNIQUE ("email")
      )`);

    await q.query(`
      CREATE TABLE "password_resets" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "token_hash" char(64) NOT NULL,
        "expires_at" timestamptz NOT NULL,
        "used_at" timestamptz,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_password_resets_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_password_resets_token_hash" UNIQUE ("token_hash"),
        CONSTRAINT "FK_password_resets_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      )`);
    await q.query(`CREATE INDEX "IDX_password_resets_user_id" ON "password_resets" ("user_id")`);

    // Shape required by connect-pg-simple (node_modules/connect-pg-simple/table.sql)
    await q.query(`
      CREATE TABLE "sessions" (
        "sid" varchar NOT NULL COLLATE "default",
        "sess" json NOT NULL,
        "expire" timestamp(6) NOT NULL,
        CONSTRAINT "PK_sessions_sid" PRIMARY KEY ("sid")
      )`);
    await q.query(`CREATE INDEX "IDX_sessions_expire" ON "sessions" ("expire")`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "sessions"`);
    await q.query(`DROP TABLE "password_resets"`);
    await q.query(`DROP TABLE "users"`);
    await q.query(`DROP TYPE "user_status"`);
    await q.query(`DROP TYPE "user_role"`);
  }
}
