import type { Mailer, MailMessage } from "../../domain/notification/Mailer";

/** Dev adapter (no SMTP configured) — prints the mail instead of sending it. */
export class ConsoleMailer implements Mailer {
  async send({ to, subject, text }: MailMessage): Promise<void> {
    console.info(`[mail] (SMTP not configured) to ${to.join(", ")} — ${subject}\n${text}`);
  }
}
