"use client";

import { useState } from "react";
import { AdminTopbar } from "@/components/layout/AdminTopbar";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { SearchInput } from "@/components/ui/SearchInput";
import { Spinner } from "@/components/ui/Spinner";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/ToastProvider";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { interpolate } from "@/lib/format";
import { selectCan, selectCurrentUser } from "@/store/auth/authSlice";
import { useAppSelector } from "@/store/hooks";
import {
  useListInvitesQuery,
  useListMembersQuery,
  useResendInviteMutation,
  useRevokeInviteMutation,
  useUpdateMemberMutation,
} from "@/store/team/teamApi";
import type { AssignableRole, Invite, Member } from "@/store/team/types";
import { ActivityLog } from "./ActivityLog";
import { InviteDialog } from "./InviteDialog";
import { MemberDialog } from "./MemberDialog";
import { MembersTable, type TeamRow } from "./MembersTable";
import { Panel, PanelEmpty } from "./Panel";
import { RolesMatrix } from "./RolesMatrix";

type TeamTab = "members" | "invites" | "activity";

/** Figma: Admin · Team & Roles (15:16039) — tabs, Members table, Roles & permissions, invite modal (15:16742). */
export function TeamView({
  locale,
  t: admin,
  roles,
}: {
  locale: Locale;
  t: Dictionary["admin"];
  roles: Dictionary["auth"]["roles"];
}) {
  const t = admin.team;
  const toast = useToast();
  const canManage = useAppSelector((s) => selectCan(s, "team", "manage"));
  const me = useAppSelector(selectCurrentUser);
  const members = useListMembersQuery();
  const invites = useListInvitesQuery();
  const [updateMember] = useUpdateMemberMutation();
  const [resendInvite] = useResendInviteMutation();
  const [revokeInvite] = useRevokeInviteMutation();

  const [tab, setTab] = useState<TeamTab>("members");
  const [search, setSearch] = useState("");
  const [inviting, setInviting] = useState(false);
  const [managingId, setManagingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const memberList = members.data?.members ?? [];
  const seats = members.data?.seats;
  const inviteList = invites.data ?? [];
  const managing = memberList.find((m) => m.id === managingId) ?? null;

  const needle = search.trim().toLowerCase();
  const matches = (...values: string[]) => !needle || values.some((v) => v.toLowerCase().includes(needle));
  const memberRows: TeamRow[] = memberList
    .filter((m) => matches(m.name, m.email))
    .map((member) => ({ kind: "member", id: member.id, member }));
  const inviteRows = (filter: boolean): TeamRow[] =>
    inviteList.filter((i) => !filter || matches(i.email)).map((invite) => ({ kind: "invite", id: invite.id, invite }));

  const run = async (action: Promise<{ error: unknown } | { data: unknown }>, success: string) => {
    setActionError(null);
    const result = await action;
    if ("error" in result) setActionError(errorMessage(admin.errors, toApiError(result.error).code));
    else toast.show({ tone: "success", title: success });
  };

  const changeRole = (member: Member, role: AssignableRole) =>
    run(updateMember({ id: member.id, role }).then((r) => r), interpolate(t.member.roleChanged, { name: member.name, role: roles[role] }));
  const resend = (invite: Invite) =>
    run(resendInvite(invite.id).then((r) => r), interpolate(t.invites.resent, { email: invite.email }));
  const revoke = (invite: Invite) =>
    run(revokeInvite(invite.id).then((r) => r), interpolate(t.invites.revoked, { email: invite.email }));

  const loading = members.isLoading || invites.isLoading;
  const loadError = members.error ?? invites.error;

  const table = (rows: TeamRow[]) => (
    <MembersTable
      rows={rows}
      locale={locale}
      t={t}
      roles={roles}
      canManage={canManage}
      currentUserId={me?.id}
      onChangeRole={changeRole}
      onManage={(member) => setManagingId(member.id)}
      onResend={resend}
      onRevoke={revoke}
    />
  );

  return (
    <>
      <AdminTopbar
        title={t.title}
        subtitle={t.subtitle}
        actions={
          canManage && (
            <Button size="md" onClick={() => setInviting(true)}>
              {t.invite}
            </Button>
          )
        }
      />
      <main className="flex flex-col gap-6 p-5 lg:p-8">
        <Tabs
          label={t.tabsLabel}
          value={tab}
          onChange={setTab}
          items={[
            { value: "members", label: t.tabs.members, count: memberList.length },
            { value: "invites", label: t.tabs.invites, count: inviteList.length },
            { value: "activity", label: t.tabs.activity },
          ]}
        />

        {actionError && <Notice tone="error">{actionError}</Notice>}

        {tab === "activity" ? (
          <ActivityLog locale={locale} t={t} roles={roles} errors={admin.errors} />
        ) : loading ? (
          <div className="grid place-items-center py-20">
            <Spinner className="size-6 text-indigo-ink" />
          </div>
        ) : loadError ? (
          <Notice tone="error" title={t.loadError}>
            <span className="flex flex-wrap items-center gap-3">
              {errorMessage(admin.errors, toApiError(loadError).code)}
              <button
                type="button"
                onClick={() => {
                  void members.refetch();
                  void invites.refetch();
                }}
                className="text-label-s text-indigo-ink underline underline-offset-4"
              >
                {admin.retry}
              </button>
            </span>
          </Notice>
        ) : tab === "members" ? (
          <>
            <Panel
              title={t.members.title}
              action={<SearchInput label={t.members.search} value={search} onChange={(e) => setSearch(e.target.value)} className="w-full sm:w-72" />}
            >
              {seats && (
                <p className="-mt-3 mb-6 text-body-s text-ink-400">
                  {interpolate(t.members.subtitle, { used: seats.used, max: seats.max })}
                </p>
              )}
              {memberRows.length + inviteRows(true).length === 0 ? (
                <PanelEmpty>{t.members.noMatch}</PanelEmpty>
              ) : (
                table([...memberRows, ...inviteRows(true)])
              )}
            </Panel>
            <RolesMatrix t={t} roles={roles} errors={admin.errors} showEdit={canManage} />
          </>
        ) : (
          <Panel title={t.invites.title}>
            <p className="-mt-3 mb-6 text-body-s text-ink-400">{t.invites.subtitle}</p>
            {inviteList.length === 0 ? <PanelEmpty>{t.invites.empty}</PanelEmpty> : table(inviteRows(false))}
          </Panel>
        )}
      </main>

      {canManage && (
        <>
          <InviteDialog open={inviting} onClose={() => setInviting(false)} locale={locale} t={t} roles={roles} errors={admin.errors} />
          <MemberDialog member={managing} onClose={() => setManagingId(null)} t={t} roles={roles} errors={admin.errors} />
        </>
      )}
    </>
  );
}
