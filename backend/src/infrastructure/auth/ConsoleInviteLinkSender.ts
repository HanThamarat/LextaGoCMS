import type { InviteLinkSender } from "../../domain/team/InviteLinkSender";

const LOCALES = ["en", "th", "ru"];

/** Dev adapter — prints the link. Replace with an email adapter (same port) when a mail service is added. */
export class ConsoleInviteLinkSender implements InviteLinkSender {
  constructor(private readonly appUrl: string) {}

  async send({ to, invitedByName, role, token, locale, expiresAt }: Parameters<InviteLinkSender["send"]>[0]): Promise<void> {
    const lang = LOCALES.includes(locale) ? locale : "en";
    const link = `${this.appUrl}/${lang}/admin/accept-invite?token=${encodeURIComponent(token)}`;
    console.info(`[team] ${invitedByName} invited <${to}> as ${role} — valid until ${expiresAt.toISOString()}\n       ${link}`);
  }
}
