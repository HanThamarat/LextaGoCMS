import type { MigrationInterface, QueryRunner } from "typeorm";

type L = { en: string; th: string; ru: string };

/** The four cases that were hard-coded on the homepage (dictionaries `work.items`). */
const SEED: Array<{
  slug: string;
  title: string;
  subtitle: L;
  category: L;
  summary: L;
  tags: string[];
  accent: string;
}> = [
  {
    slug: "lae-lay-grill",
    title: "Lae Lay Grill",
    subtitle: { en: "Restaurant Website & CMS", th: "เว็บไซต์ร้านอาหาร & CMS", ru: "сайт ресторана и CMS" },
    category: { en: "Web app", th: "เว็บแอป", ru: "Веб-приложение" },
    summary: { en: "Reservations, menu, chatbot", th: "จองโต๊ะ เมนู แชตบอต", ru: "Бронь, меню, чат-бот" },
    tags: ["Web app", "Reservation", "CMS", "Chatbot"],
    accent: "indigo",
  },
  {
    slug: "community-hub",
    title: "Community Hub",
    subtitle: { en: "Local Marketplace", th: "ตลาดชุมชนออนไลน์", ru: "локальный маркетплейс" },
    category: { en: "Platform", th: "แพลตฟอร์ม", ru: "Платформа" },
    summary: { en: "Buyer, seller & admin", th: "ผู้ซื้อ ผู้ขาย และแอดมิน", ru: "Покупатели, продавцы и админ" },
    tags: ["Platform", "Marketplace", "Admin"],
    accent: "coral",
  },
  {
    slug: "the-aj-explorer",
    title: "THE AJ EXPLORER",
    subtitle: { en: "Travel Booking", th: "ระบบจองทัวร์", ru: "бронирование туров" },
    category: { en: "Web app", th: "เว็บแอป", ru: "Веб-приложение" },
    summary: {
      en: "Packages, booking & back office",
      th: "แพ็กเกจ การจอง และหลังบ้าน",
      ru: "Пакеты, бронь и бэк-офис",
    },
    tags: ["Web app", "Booking", "Back office"],
    accent: "mint",
  },
  {
    slug: "white-eed",
    title: "WHITE.EED",
    subtitle: { en: "Back Office & Stock", th: "ระบบหลังบ้าน & สต็อก", ru: "бэк-офис и склад" },
    category: { en: "Business system", th: "ระบบธุรกิจ", ru: "Бизнес-система" },
    summary: { en: "Products, orders, reports", th: "สินค้า คำสั่งซื้อ รายงาน", ru: "Товары, заказы, отчёты" },
    tags: ["Business system", "Stock", "Reports"],
    accent: "lime",
  },
];

export class AddProjects1765600000000 implements MigrationInterface {
  name = "AddProjects1765600000000";

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TYPE "project_status" AS ENUM ('draft', 'published')`);
    await q.query(`CREATE TYPE "project_accent" AS ENUM ('indigo', 'coral', 'mint', 'lime')`);
    await q.query(`
      CREATE TABLE "projects" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "slug" varchar(80) NOT NULL,
        "title" varchar(120) NOT NULL,
        "subtitle" jsonb NOT NULL,
        "category" jsonb NOT NULL,
        "summary" jsonb NOT NULL,
        "tags" text[] NOT NULL DEFAULT '{}',
        "link" varchar(500),
        "cover_url" varchar(300),
        "accent" "project_accent" NOT NULL DEFAULT 'indigo',
        "status" "project_status" NOT NULL DEFAULT 'draft',
        "featured" boolean NOT NULL DEFAULT false,
        "sort_order" integer NOT NULL DEFAULT 0,
        "published_at" timestamptz,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_projects_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_projects_slug" UNIQUE ("slug")
      )`);
    await q.query(`CREATE INDEX "IDX_projects_sort_order" ON "projects" ("sort_order")`);

    for (const [i, p] of SEED.entries()) {
      await q.query(
        `INSERT INTO "projects"
          ("slug", "title", "subtitle", "category", "summary", "tags", "accent", "status", "featured", "sort_order", "published_at")
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'published', true, $8, now())`,
        [p.slug, p.title, JSON.stringify(p.subtitle), JSON.stringify(p.category), JSON.stringify(p.summary), p.tags, p.accent, i],
      );
    }
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "projects"`);
    await q.query(`DROP TYPE "project_accent"`);
    await q.query(`DROP TYPE "project_status"`);
  }
}
