import { EntitySchema } from "typeorm";
import type { NotificationSettings } from "../../../domain/notification/NotificationSettings";

/** Single-row table (id is always 1). */
export type NotificationSettingsRow = NotificationSettings & { id: number };

export const NotificationSettingsSchema = new EntitySchema<NotificationSettingsRow>({
  name: "NotificationSettings",
  tableName: "notification_settings",
  columns: {
    id: { type: "smallint", primary: true },
    leadRecipients: { name: "lead_recipients", type: "text", array: true, default: () => "'{}'" },
    taskAssignedEnabled: { name: "task_assigned_enabled", type: "boolean", default: true },
  },
});
