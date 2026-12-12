import type { MigrationInterface, QueryRunner } from "typeorm";

export class AddWork1766200000000 implements MigrationInterface {
  name = "AddWork1766200000000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TYPE "work_color" AS ENUM ('indigo','lime','mint','amber','coral')`);
    await q.query(`CREATE TYPE "work_project_status" AS ENUM ('active','on_hold','completed','archived')`);
    await q.query(`CREATE TYPE "work_task_status" AS ENUM ('todo','in_progress','review','done')`);
    await q.query(`CREATE TYPE "work_task_priority" AS ENUM ('low','medium','high','urgent')`);
    await q.query(`
      CREATE TABLE "work_projects" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "key" varchar(6) NOT NULL,
        "name" varchar(80) NOT NULL,
        "description" text,
        "color" "work_color" NOT NULL DEFAULT 'indigo',
        "status" "work_project_status" NOT NULL DEFAULT 'active',
        "lead_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
        "start_date" date,
        "due_date" date,
        "task_seq" integer NOT NULL DEFAULT 0,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_work_projects_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_work_projects_key" UNIQUE ("key")
      )`);
    await q.query(`
      CREATE TABLE "work_tasks" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "project_id" uuid NOT NULL REFERENCES "work_projects"("id") ON DELETE CASCADE,
        "number" integer NOT NULL,
        "title" varchar(160) NOT NULL,
        "description" text,
        "status" "work_task_status" NOT NULL DEFAULT 'todo',
        "priority" "work_task_priority" NOT NULL DEFAULT 'medium',
        "position" integer NOT NULL DEFAULT 0,
        "assignee_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
        "created_by_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
        "labels" text[] NOT NULL DEFAULT '{}',
        "start_date" date,
        "due_date" date,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_work_tasks_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_work_tasks_project_number" UNIQUE ("project_id", "number")
      )`);
    await q.query(`CREATE INDEX "IDX_work_tasks_project_status_position" ON "work_tasks" ("project_id", "status", "position")`);
    await q.query(`CREATE INDEX "IDX_work_tasks_due_date" ON "work_tasks" ("due_date")`);
    await q.query(`CREATE INDEX "IDX_work_tasks_assignee" ON "work_tasks" ("assignee_id")`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "work_tasks"`);
    await q.query(`DROP TABLE "work_projects"`);
    await q.query(`DROP TYPE "work_task_priority"`);
    await q.query(`DROP TYPE "work_task_status"`);
    await q.query(`DROP TYPE "work_project_status"`);
    await q.query(`DROP TYPE "work_color"`);
  }
}
