import type { MigrationInterface, QueryRunner } from "typeorm";

export class AddPosts1766000000000 implements MigrationInterface {
  name = "AddPosts1766000000000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TYPE "post_status" AS ENUM ('draft', 'published')`);
    await q.query(`CREATE TYPE "post_category" AS ENUM ('case-study', 'guide', 'fastwork', 'ux-ui', 'engineering')`);
    await q.query(`
      CREATE TABLE "posts" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "slug" varchar(80) NOT NULL,
        "title" varchar(150) NOT NULL,
        "excerpt" varchar(300) NOT NULL DEFAULT '',
        "body" jsonb NOT NULL,
        "category" "post_category" NOT NULL DEFAULT 'guide',
        "tags" text[] NOT NULL DEFAULT '{}',
        "cover_url" varchar(300),
        "status" "post_status" NOT NULL DEFAULT 'draft',
        "published_at" timestamptz,
        "word_count" integer NOT NULL DEFAULT 0,
        "show_fastwork_cta" boolean NOT NULL DEFAULT true,
        "featured" boolean NOT NULL DEFAULT false,
        "author_id" uuid REFERENCES "users" ("id") ON DELETE SET NULL,
        "author_name" varchar(120) NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_posts_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_posts_slug" UNIQUE ("slug")
      )`);
    await q.query(`CREATE INDEX "IDX_posts_published_at" ON "posts" ("published_at")`);
    await q.query(`CREATE INDEX "IDX_posts_status" ON "posts" ("status")`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "posts"`);
    await q.query(`DROP TYPE "post_category"`);
    await q.query(`DROP TYPE "post_status"`);
  }
}
