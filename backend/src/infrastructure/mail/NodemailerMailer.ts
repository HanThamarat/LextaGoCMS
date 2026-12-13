import nodemailer, { type Transporter } from "nodemailer";
import { LOGO_CID, type Mailer, type MailMessage } from "../../domain/notification/Mailer";
import { LOGO_MARK_PNG } from "./logoMark";

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string | null;
  pass: string | null;
  from: string;
}

/** SMTP adapter. One message per send, recipients in Bcc so addresses aren't shared between them. */
export class NodemailerMailer implements Mailer {
  private readonly transport: Transporter;

  constructor(private readonly config: SmtpConfig) {
    this.transport = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: config.user && config.pass ? { user: config.user, pass: config.pass } : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }

  async send({ to, subject, html, text }: MailMessage): Promise<void> {
    await this.transport.sendMail({
      from: this.config.from,
      to: to.length === 1 ? to[0] : this.config.from,
      bcc: to.length === 1 ? undefined : to,
      subject,
      html,
      text,
      attachments: [{ filename: "lextago.png", content: LOGO_MARK_PNG, contentType: "image/png", cid: LOGO_CID }],
    });
  }
}
