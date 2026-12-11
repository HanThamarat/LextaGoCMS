import type { MigrationInterface, QueryRunner } from "typeorm";

export class InitLeads1765400000000 implements MigrationInterface {
  name = "InitLeads1765400000000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TYPE "lead_source" AS ENUM ('website', 'fastwork', 'instagram', 'referral')`);
    await q.query(`CREATE TYPE "lead_stage" AS ENUM ('new', 'contacted', 'proposal_sent', 'won', 'lost')`);
    await q.query(`
      CREATE TABLE "leads" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" varchar(120) NOT NULL,
        "email" varchar(200) NOT NULL,
        "scope" text NOT NULL,
        "source" "lead_source" NOT NULL DEFAULT 'website',
        "stage" "lead_stage" NOT NULL DEFAULT 'new',
        "budget" integer,
        "notes" text,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_leads_id" PRIMARY KEY ("id")
      )`);
    await q.query(`CREATE INDEX "IDX_leads_stage" ON "leads" ("stage")`);
    await q.query(`CREATE INDEX "IDX_leads_created_at" ON "leads" ("created_at")`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "leads"`);
    await q.query(`DROP TYPE "lead_stage"`);
    await q.query(`DROP TYPE "lead_source"`);
  }
}
