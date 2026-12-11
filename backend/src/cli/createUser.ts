/**
 * Create an admin user (there is no public sign-up).
 *   npm run user:create -- --email han@lextago.studio --name "Han Thamarat" --role owner [--password ...]
 * In Docker: docker compose exec backend npm run user:create -- ...
 * Without --password a strong one is generated and printed once.
 */
import { randomBytes } from "node:crypto";
import { parseArgs } from "node:util";
import { buildContainer } from "../container";
import { AppDataSource } from "../infrastructure/database/data-source";

async function main() {
  const { values } = parseArgs({
    options: {
      email: { type: "string" },
      name: { type: "string" },
      role: { type: "string", default: "owner" },
      password: { type: "string" },
    },
  });
  const generated = !values.password;
  const password = values.password ?? randomBytes(12).toString("base64url");

  await AppDataSource.initialize(); // runs pending migrations
  try {
    const { useCases } = buildContainer(AppDataSource);
    const user = await useCases.createUser.execute({ ...values, password });
    console.log(`Created ${user.role} ${user.name} <${user.email}> (${user.id})`);
    if (generated) console.log(`Password (shown once): ${password}`);
  } finally {
    await AppDataSource.destroy();
  }
}

main().then(
  () => process.exit(0),
  (err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  },
);
