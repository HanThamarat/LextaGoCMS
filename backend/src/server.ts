import { env } from "./config/env";
import { buildContainer } from "./container";
import { AppDataSource } from "./infrastructure/database/data-source";
import { createApp } from "./presentation/http/app";

async function start() {
  try {
    await AppDataSource.initialize(); // also runs pending migrations
    const container = buildContainer(AppDataSource);
    if (env.initialUser) {
      const created = await container.useCases.seedInitialUser.execute(env.initialUser);
      if (created) console.log(`Created initial ${created.role}: ${created.email}`);
    }
    const app = createApp(container);
    const server = app.listen(env.port, () => {
      console.log(`Server is running on port: ${env.port}`);
      console.log(`Mail: ${env.smtp ? `SMTP ${env.smtp.host}:${env.smtp.port}` : "console (SMTP_HOST not set)"}`);
      console.log(`Upload storage: ${env.storageDriver}${env.r2 ? ` (bucket ${env.r2.bucket})` : ""}`);
    });

    const shutdown = async () => {
      server.close();
      await AppDataSource.destroy();
      process.exit(0);
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Error starting the server:", error);
    process.exit(1);
  }
}

start();
