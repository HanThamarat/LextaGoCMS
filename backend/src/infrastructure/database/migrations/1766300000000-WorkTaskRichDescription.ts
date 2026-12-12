import type { MigrationInterface, QueryRunner } from "typeorm";

/** Task descriptions become rich text (editor JSON). Existing plain text turns into one paragraph per line. */
export class WorkTaskRichDescription1766300000000 implements MigrationInterface {
  name = "WorkTaskRichDescription1766300000000";

  // `ALTER … TYPE … USING` can't contain a subquery → add a column, backfill, swap.
  async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "work_tasks" ADD "description_doc" jsonb`);
    await q.query(`
      UPDATE "work_tasks" t SET "description_doc" = jsonb_build_object('type', 'doc', 'content', d.paragraphs)
        FROM (
          SELECT w.id, jsonb_agg(jsonb_build_object('type', 'paragraph', 'content', jsonb_build_array(jsonb_build_object('type', 'text', 'text', line)))) AS paragraphs
            FROM "work_tasks" w, unnest(regexp_split_to_array(w.description, E'\\r?\\n')) AS line
           WHERE w.description IS NOT NULL AND btrim(line) <> ''
           GROUP BY w.id
        ) d
       WHERE t.id = d.id`);
    await q.query(`ALTER TABLE "work_tasks" DROP COLUMN "description"`);
    await q.query(`ALTER TABLE "work_tasks" RENAME COLUMN "description_doc" TO "description"`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "work_tasks" ADD "description_text" text`);
    await q.query(`
      UPDATE "work_tasks" t SET "description_text" = d.body
        FROM (
          SELECT w.id, string_agg(coalesce((SELECT string_agg(n->>'text', '') FROM jsonb_array_elements(p->'content') n), ''), E'\\n') AS body
            FROM "work_tasks" w, jsonb_array_elements(w.description->'content') p
           WHERE w.description IS NOT NULL
           GROUP BY w.id
        ) d
       WHERE t.id = d.id`);
    await q.query(`ALTER TABLE "work_tasks" DROP COLUMN "description"`);
    await q.query(`ALTER TABLE "work_tasks" RENAME COLUMN "description_text" TO "description"`);
  }
}
