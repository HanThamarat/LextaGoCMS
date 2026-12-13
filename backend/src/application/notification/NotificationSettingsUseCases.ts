import { ValidationError } from "../../domain/shared/DomainError";
import {
  NOTIFICATION_LIMITS,
  type NotificationSettings,
  type NotificationSettingsRepository,
} from "../../domain/notification/NotificationSettings";
import { EMAIL_RE, has, text } from "../shared/validate";

export class GetNotificationSettings {
  constructor(private readonly settings: NotificationSettingsRepository) {}
  execute(): Promise<NotificationSettings> {
    return this.settings.get();
  }
}

/** Partial update: only the keys that are present change. */
export class UpdateNotificationSettings {
  constructor(private readonly settings: NotificationSettingsRepository) {}

  async execute(input: Record<string, unknown>): Promise<NotificationSettings> {
    const current = await this.settings.get();
    const next = { ...current };

    if (has(input, "leadRecipients")) {
      if (!Array.isArray(input.leadRecipients)) {
        throw new ValidationError("Recipients must be a list of email addresses.", "invalid_recipients");
      }
      const emails = new Set<string>();
      for (const raw of input.leadRecipients) {
        const email = text(raw, NOTIFICATION_LIMITS.email).toLowerCase();
        if (!email) continue;
        if (!EMAIL_RE.test(email)) throw new ValidationError("Please enter a valid email address.", "invalid_email");
        emails.add(email);
      }
      if (emails.size > NOTIFICATION_LIMITS.maxRecipients) {
        throw new ValidationError("Too many recipients.", "too_many_recipients");
      }
      next.leadRecipients = [...emails];
    }

    if (has(input, "taskAssignedEnabled")) {
      if (typeof input.taskAssignedEnabled !== "boolean") {
        throw new ValidationError("Must be true or false.", "invalid_toggle");
      }
      next.taskAssignedEnabled = input.taskAssignedEnabled;
    }

    return this.settings.save(next);
  }
}
