import type { ResetLinkSender } from "../../domain/auth/ResetLinkSender";

const LOCALES = ["en", "th", "ru"];

/** Dev adapter — prints the link. Replace with an email adapter (same port) when a mail service is added. */
export class ConsoleResetLinkSender implements ResetLinkSender {
  constructor(private readonly appUrl: string) {}

  async send({ to, name, token, locale, expiresAt }: Parameters<ResetLinkSender["send"]>[0]): Promise<void> {
    const lang = LOCALES.includes(locale) ? locale : "en";
    const link = `${this.appUrl}/${lang}/admin/reset-password?token=${encodeURIComponent(token)}`;
    console.info(`[auth] Password reset for ${name} <${to}> — valid until ${expiresAt.toISOString()}\n       ${link}`);
  }
}
