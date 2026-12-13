/** Content-ID of the logo mark. Templates reference it as `<img src="cid:lextago-logo">`; SMTP adapters attach the image under this id. */
export const LOGO_CID = "lextago-logo";

export interface MailMessage {
  to: string[];
  subject: string;
  html: string;
  text: string;
}

/** Port — sends one email (SMTP via nodemailer in production, console in dev). Rejects on delivery failure. */
export interface Mailer {
  send(message: MailMessage): Promise<void>;
}
