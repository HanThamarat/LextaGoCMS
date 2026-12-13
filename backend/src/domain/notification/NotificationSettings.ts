/** Who gets emailed about what — one row for the whole studio (Admin · Settings → Notifications). */
export interface NotificationSettings {
  /** Every address gets a mail for each new brief. Empty = nobody is emailed. */
  leadRecipients: string[];
  /** Email the assignee when a task is assigned to them. */
  taskAssignedEnabled: boolean;
}

export const NOTIFICATION_LIMITS = { maxRecipients: 10, email: 200 } as const;

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = { leadRecipients: [], taskAssignedEnabled: true };

/** Port — implemented in infrastructure (TypeORM). */
export interface NotificationSettingsRepository {
  /** Defaults when nothing was saved yet. */
  get(): Promise<NotificationSettings>;
  save(settings: NotificationSettings): Promise<NotificationSettings>;
}
