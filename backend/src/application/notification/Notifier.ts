import type { Lead } from "../../domain/lead/Lead";
import type { Mailer } from "../../domain/notification/Mailer";
import type { NotificationSettingsRepository } from "../../domain/notification/NotificationSettings";
import type { User } from "../../domain/user/User";
import type { WorkProject, WorkTask } from "../../domain/work/Work";
import { newLeadEmail, taskAssignedEmail } from "./emailTemplates";

/**
 * Sends the studio's notification emails. Every method is fire-and-forget: it never throws and callers
 * must not await it, so a mail outage can't fail or slow a request (the public brief form especially).
 */
export class Notifier {
  constructor(
    private readonly mailer: Mailer,
    private readonly settings: NotificationSettingsRepository,
    private readonly appUrl: string,
  ) {}

  newLead(lead: Pick<Lead, "name" | "email" | "scope" | "source">): void {
    void this.run("new lead", async () => {
      const { leadRecipients } = await this.settings.get();
      if (!leadRecipients.length) return;
      const message = newLeadEmail(lead, `${this.appUrl}/en/admin/leads`);
      await this.mailer.send({ to: leadRecipients, ...message });
    });
  }

  /** `assignee` is the new owner of `task`; `assignedBy` is who did it (null = unknown). No mail for self-assignment. */
  taskAssigned(task: WorkTask, project: Pick<WorkProject, "key" | "name" | "id">, assignee: User, assignedBy: Pick<User, "id" | "name"> | null): void {
    if (assignedBy?.id === assignee.id) return;
    void this.run("task assigned", async () => {
      if (!(await this.settings.get()).taskAssignedEnabled) return;
      const message = taskAssignedEmail(
        { ref: `${project.key}-${task.number}`, title: task.title, priority: task.priority, dueDate: task.dueDate, projectName: project.name },
        assignedBy?.name ?? null,
        assignee.name,
        `${this.appUrl}/en/admin/work/${project.id}`,
      );
      await this.mailer.send({ to: [assignee.email], ...message });
    });
  }

  private async run(what: string, job: () => Promise<void>): Promise<void> {
    try {
      await job();
    } catch (error) {
      console.error(`[mail] ${what} notification failed:`, error instanceof Error ? error.message : error);
    }
  }
}
