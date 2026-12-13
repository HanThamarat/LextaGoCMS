import type { MigrationInterface, QueryRunner } from "typeorm";

/** Email notifications: one settings row (who gets new-brief mails, task-assignment mails on/off). */
export class AddNotificationSettings1766600000000 implements MigrationInterface {
  name = "AddNotificationSettings1766600000000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE "notification_settings" (
        "id" smallint NOT NULL,
        "lead_recipients" text[] NOT NULL DEFAULT '{}',
        "task_assigned_enabled" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_notification_settings_id" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_notification_settings_single_row" CHECK ("id" = 1)
      )`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "notification_settings"`);
  }
}
