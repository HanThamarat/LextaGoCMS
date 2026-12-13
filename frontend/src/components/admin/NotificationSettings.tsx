"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import { TagInput } from "@/components/ui/TagInput";
import { useToast } from "@/components/ui/ToastProvider";
import { Toggle } from "@/components/ui/Toggle";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { interpolate } from "@/lib/format";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { useGetNotificationSettingsQuery, useUpdateNotificationSettingsMutation } from "@/store/settings/settingsApi";
import type { NotificationSettings as Settings } from "@/store/settings/types";
import { selectCan } from "@/store/auth/authSlice";
import { useAppSelector } from "@/store/hooks";
import { Panel } from "./Panel";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Settings → Notifications (owner): who is emailed about new briefs, and the task-assignment switch. */
export function NotificationSettings({ t }: { t: Dictionary["admin"] }) {
  const canManage = useAppSelector((s) => selectCan(s, "settings", "manage"));
  // The API is owner-only too; other roles never see (or request) this panel.
  return canManage ? <NotificationPanel t={t} /> : null;
}

function NotificationPanel({ t }: { t: Dictionary["admin"] }) {
  const n = t.settings.notifications;
  const { data, isLoading, isError } = useGetNotificationSettingsQuery();
  return (
    <Panel title={n.title} className="max-w-xl">
      {isLoading ? (
        <Spinner />
      ) : isError || !data ? (
        <Notice tone="error">{n.loadError}</Notice>
      ) : (
        <NotificationForm key={JSON.stringify(data)} saved={data} t={t} />
      )}
    </Panel>
  );
}

function NotificationForm({ saved, t }: { saved: Settings; t: Dictionary["admin"] }) {
  const n = t.settings.notifications;
  const toast = useToast();
  const [update, { isLoading: saving }] = useUpdateNotificationSettingsMutation();
  const [recipients, setRecipients] = useState(saved.leadRecipients);
  const [taskEnabled, setTaskEnabled] = useState(saved.taskAssignedEnabled);
  const [error, setError] = useState<string | null>(null);

  const dirty = taskEnabled !== saved.taskAssignedEnabled || recipients.join("\n") !== saved.leadRecipients.join("\n");
  const invalid = recipients.find((e) => !EMAIL_RE.test(e));

  const save = async () => {
    if (invalid) return setError(n.invalidEmail);
    setError(null);
    const result = await update({ leadRecipients: recipients, taskAssignedEnabled: taskEnabled });
    if ("error" in result) return setError(errorMessage(t.errors, toApiError(result.error).code));
    toast.show({ tone: "success", title: n.saved });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="max-w-md text-body-s text-ink-300">{n.leadsBody}</p>
        <TagInput
          label={n.leadsLabel}
          value={recipients}
          onChange={(v) => setRecipients(v.map((e) => e.toLowerCase()))}
          placeholder={n.leadsPlaceholder}
          removeLabel={(tag) => interpolate(n.remove, { email: tag })}
          maxLength={200}
        />
        {recipients.length === 0 && <p className="text-label-s text-ink-400">{n.leadsEmpty}</p>}
      </div>
      <div className="flex flex-col gap-2">
        <p className="max-w-md text-body-s text-ink-300">{n.tasksBody}</p>
        <Toggle label={n.tasksLabel} checked={taskEnabled} onChange={(e) => setTaskEnabled(e.target.checked)} />
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <div>
        <Button type="button" variant="accent" size="md" disabled={!dirty || saving} onClick={save} icon={saving ? <Spinner /> : undefined}>
          {n.save}
        </Button>
      </div>
    </div>
  );
}
