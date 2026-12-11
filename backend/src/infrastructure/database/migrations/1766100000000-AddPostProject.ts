import type { MigrationInterface, QueryRunner } from "typeorm";

/** A post can be about one portfolio project. Deleting the project keeps the post and just unlinks it. */
export class AddPostProject1766100000000 implements MigrationInterface {
  name = "AddPostProject1766100000000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "posts" ADD COLUMN "project_id" uuid REFERENCES "projects" ("id") ON DELETE SET NULL`);
    await q.query(`CREATE INDEX "IDX_posts_project_id" ON "posts" ("project_id")`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP INDEX "IDX_posts_project_id"`);
    await q.query(`ALTER TABLE "posts" DROP COLUMN "project_id"`);
  }
}
