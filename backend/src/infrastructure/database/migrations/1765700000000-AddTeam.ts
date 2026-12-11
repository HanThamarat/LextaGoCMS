import type { MigrationInterface, QueryRunner } from "typeorm";

/** Team & Roles: per-member scope + last seen on users, `invites`, and the `team_activity` log. */
export class AddTeam1765700000000 implements MigrationInterface {
  name = "AddTeam1765700000000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "users" ADD "scope" text[]`);
    await q.query(`ALTER TABLE "users" ADD "last_seen_at" timestamptz`);
    await q.query(`UPDATE "users" SET "last_seen_at" = "last_login_at"`);

    await q.query(`
      CREATE TABLE "invites" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "email" varchar(200) NOT NULL,
        "role" "user_role" NOT NULL,
        "scope" text[],
        "token_hash" char(64) NOT NULL,
        "locale" varchar(5) NOT NULL DEFAULT 'en',
        "invited_by_id" uuid,
        "invited_by_name" varchar(120) NOT NULL,
        "expires_at" timestamptz NOT NULL,
        "accepted_at" timestamptz,
        "revoked_at" timestamptz,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_invites_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_invites_token_hash" UNIQUE ("token_hash"),
        CONSTRAINT "FK_invites_invited_by_id" FOREIGN KEY ("invited_by_id") REFERENCES "users"("id") ON DELETE SET NULL
      )`);
    await q.query(`CREATE INDEX "IDX_invites_email" ON "invites" ("email")`);

    await q.query(`
      CREATE TABLE "team_activity" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "actor_id" uuid,
        "actor_name" varchar(120) NOT NULL,
        "action" varchar(40) NOT NULL,
        "target_email" varchar(200),
        "target_name" varchar(120),
        "meta" jsonb,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_team_activity_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_team_activity_actor_id" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE SET NULL
      )`);
    await q.query(`CREATE INDEX "IDX_team_activity_created_at" ON "team_activity" ("created_at")`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "team_activity"`);
    await q.query(`DROP TABLE "invites"`);
    await q.query(`ALTER TABLE "users" DROP COLUMN "last_seen_at"`);
    await q.query(`ALTER TABLE "users" DROP COLUMN "scope"`);
  }
}
