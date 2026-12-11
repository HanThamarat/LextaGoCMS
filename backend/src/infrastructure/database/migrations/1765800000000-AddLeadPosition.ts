import type { MigrationInterface, QueryRunner } from "typeorm";

export class AddLeadPosition1765800000000 implements MigrationInterface {
  name = "AddLeadPosition1765800000000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "leads" ADD "position" integer NOT NULL DEFAULT 0`);
    // Keep today's order (newest first) inside each column
    await q.query(`
      UPDATE "leads" l SET "position" = r.rn
        FROM (SELECT id, ROW_NUMBER() OVER (PARTITION BY stage ORDER BY created_at DESC) - 1 AS rn FROM "leads") r
       WHERE l.id = r.id`);
    await q.query(`DROP INDEX "IDX_leads_stage"`);
    await q.query(`CREATE INDEX "IDX_leads_stage_position" ON "leads" ("stage", "position")`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP INDEX "IDX_leads_stage_position"`);
    await q.query(`CREATE INDEX "IDX_leads_stage" ON "leads" ("stage")`);
    await q.query(`ALTER TABLE "leads" DROP COLUMN "position"`);
  }
}
