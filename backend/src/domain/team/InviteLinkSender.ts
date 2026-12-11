import type { AssignableRole } from "../user/User";

/** Port — delivers the invite link (console in dev; swap for an email adapter later, like ResetLinkSender). */
export interface InviteLinkSender {
  send(input: {
    to: string;
    invitedByName: string;
    role: AssignableRole;
    token: string;
    locale: string;
    expiresAt: Date;
  }): Promise<void>;
}
