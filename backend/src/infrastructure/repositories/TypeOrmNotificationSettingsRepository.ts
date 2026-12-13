import type { DataSource, Repository } from "typeorm";
import { DEFAULT_NOTIFICATION_SETTINGS, type NotificationSettings, type NotificationSettingsRepository } from "../../domain/notification/NotificationSettings";
import { NotificationSettingsSchema, type NotificationSettingsRow } from "../database/schemas/NotificationSettingsSchema";

export class TypeOrmNotificationSettingsRepository implements NotificationSettingsRepository {
  private readonly repo: Repository<NotificationSettingsRow>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(NotificationSettingsSchema);
  }

  async get(): Promise<NotificationSettings> {
    const row = await this.repo.findOneBy({ id: 1 });
    return row
      ? { leadRecipients: row.leadRecipients, taskAssignedEnabled: row.taskAssignedEnabled }
      : { ...DEFAULT_NOTIFICATION_SETTINGS, leadRecipients: [] };
  }

  async save(settings: NotificationSettings): Promise<NotificationSettings> {
    await this.repo.save({ id: 1, ...settings });
    return this.get();
  }
}
