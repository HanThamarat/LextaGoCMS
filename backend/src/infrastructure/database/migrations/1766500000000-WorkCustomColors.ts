import type { MigrationInterface, QueryRunner } from "typeorm";

/** Work colours become free text: a preset name or a custom `#rrggbb` (validated in the application layer). */
export class WorkCustomColors1766500000000 implements MigrationInterface {
  name = "WorkCustomColors1766500000000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "work_projects" ALTER COLUMN "color" DROP DEFAULT`);
    await q.query(`ALTER TABLE "work_projects" ALTER COLUMN "color" TYPE varchar(16) USING "color"::text`);
    await q.query(`ALTER TABLE "work_projects" ALTER COLUMN "color" SET DEFAULT 'indigo'`);
    await q.query(`ALTER TABLE "work_tasks" ALTER COLUMN "color" TYPE varchar(16) USING "color"::text`);
    await q.query(`DROP TYPE "work_color"`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TYPE "work_color" AS ENUM ('indigo','lime','mint','amber','coral')`);
    // Custom colours have no enum equivalent: fall back to the default / the project's colour.
    await q.query(`UPDATE "work_projects" SET "color" = 'indigo' WHERE "color" LIKE '#%'`);
    await q.query(`UPDATE "work_tasks" SET "color" = NULL WHERE "color" LIKE '#%'`);
    await q.query(`ALTER TABLE "work_projects" ALTER COLUMN "color" DROP DEFAULT`);
    await q.query(`ALTER TABLE "work_projects" ALTER COLUMN "color" TYPE "work_color" USING "color"::"work_color"`);
    await q.query(`ALTER TABLE "work_projects" ALTER COLUMN "color" SET DEFAULT 'indigo'`);
    await q.query(`ALTER TABLE "work_tasks" ALTER COLUMN "color" TYPE "work_color" USING "color"::"work_color"`);
  }
}
