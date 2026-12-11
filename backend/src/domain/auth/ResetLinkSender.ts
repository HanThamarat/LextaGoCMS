/** Port — delivers the reset link (console in dev; swap for an email adapter later). */
export interface ResetLinkSender {
  send(input: { to: string; name: string; token: string; locale: string; expiresAt: Date }): Promise<void>;
}
