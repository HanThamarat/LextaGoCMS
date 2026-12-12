import type { MigrationInterface, QueryRunner } from "typeorm";

/** Optional per-task colour (the calendar bar / card stripe). NULL = use the project's colour. */
export class AddWorkTaskColor1766400000000 implements MigrationInterface {
  name = "AddWorkTaskColor1766400000000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "work_tasks" ADD "color" "work_color"`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "work_tasks" DROP COLUMN "color"`);
  }
}
