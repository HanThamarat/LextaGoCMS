import type { Request, Response } from "express";
import type { GetNotificationSettings, UpdateNotificationSettings } from "../../../application/notification/NotificationSettingsUseCases";

/** Thin HTTP adapter for Admin · Settings → Notifications. */
export class SettingsController {
  constructor(
    private readonly useCases: { getNotifications: GetNotificationSettings; updateNotifications: UpdateNotificationSettings },
  ) {}

  getNotifications = async (_req: Request, res: Response) => {
    res.json({ notifications: await this.useCases.getNotifications.execute() });
  };

  updateNotifications = async (req: Request, res: Response) => {
    res.json({ notifications: await this.useCases.updateNotifications.execute(req.body ?? {}) });
  };
}
