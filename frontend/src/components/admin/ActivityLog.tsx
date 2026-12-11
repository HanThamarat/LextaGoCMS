"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { formatDateTime } from "@/lib/date";
import { interpolate } from "@/lib/format";
import { useListActivityQuery } from "@/store/team/teamApi";
import type { TeamActivity } from "@/store/team/types";
import { Panel, PanelEmpty } from "./Panel";

const PAGE = 50;

/** "Han invited mint@… as Editor" — built from the dictionary template for the event's action. */
function describe(item: TeamActivity, t: Dictionary["admin"]["team"], roles: Dictionary["auth"]["roles"]) {
  const meta = item.meta ?? {};
  const roleName = (value: unknown) =>
    typeof value === "string" && value in roles ? roles[value as keyof typeof roles] : String(value ?? "");
  return interpolate(t.activity.actions[item.action], {
    actor: item.actorName,
    target: item.targetName ?? item.targetEmail ?? "",
    role: roleName(meta.role),
    from: roleName(meta.from),
    to: roleName(meta.to),
  });
}

/** Figma: Team & Roles → "Activity log" tab. Team events only, newest first. */
export function ActivityLog({
  locale,
  t,
  roles,
  errors,
}: {
  locale: Locale;
  t: Dictionary["admin"]["team"];
  roles: Dictionary["auth"]["roles"];
  errors: Dictionary["admin"]["errors"];
}) {
  const [limit, setLimit] = useState(PAGE);
  const { data, isLoading, isFetching, error } = useListActivityQuery(limit);
  const a = t.activity;

  return (
    <Panel title={a.title}>
      <p className="-mt-3 mb-6 text-body-s text-ink-400">{a.subtitle}</p>
      {isLoading ? (
        <div className="grid place-items-center py-10">
          <Spinner className="size-5 text-indigo-400" />
        </div>
      ) : error || !data ? (
        <Notice tone="error">{errorMessage(errors, toApiError(error).code)}</Notice>
      ) : data.items.length === 0 ? (
        <PanelEmpty>{a.empty}</PanelEmpty>
      ) : (
        <>
          <ul className="flex flex-col">
            {data.items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 border-t border-ink-700 py-3.5 first:border-t-0 first:pt-0">
                <Avatar name={item.actorName} size={32} />
                <p className="min-w-0 flex-1 text-body-s text-ink-200">{describe(item, t, roles)}</p>
                <time dateTime={item.createdAt} className="shrink-0 text-body-s text-ink-400">
                  {formatDateTime(item.createdAt, locale)}
                </time>
              </li>
            ))}
          </ul>
          {data.items.length < data.total && (
            <div className="mt-6 flex justify-center">
              <Button variant="secondary" size="md" arrow={false} disabled={isFetching} onClick={() => setLimit(limit + PAGE)}>
                {a.loadMore}
              </Button>
            </div>
          )}
        </>
      )}
    </Panel>
  );
}
