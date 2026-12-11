import type { MigrationInterface, QueryRunner } from "typeorm";

/** The names that were hard-coded in the "Trusted by teams at" strip (`data/home.ts`). */
const SEED = ["Northwind", "Fleetly", "Kinfolk", "Siam Pay", "Datawave", "Orbit Labs"];

export class AddClients1765900000000 implements MigrationInterface {
  name = "AddClients1765900000000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE "clients" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" varchar(80) NOT NULL,
        "link" varchar(500),
        "logo_url" varchar(300),
        "visible" boolean NOT NULL DEFAULT true,
        "sort_order" integer NOT NULL DEFAULT 0,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_clients_id" PRIMARY KEY ("id")
      )`);
    await q.query(`CREATE INDEX "IDX_clients_sort_order" ON "clients" ("sort_order")`);
    for (const [i, name] of SEED.entries()) {
      await q.query(`INSERT INTO "clients" ("name", "sort_order") VALUES ($1, $2)`, [name, i]);
    }
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "clients"`);
  }
}
