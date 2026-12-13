"use client";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { MoreIcon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { RoleSelect } from "@/components/ui/RoleSelect";
import { memberStatusBadge } from "@/data/admin";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { formatRelative, formatShortDate } from "@/lib/date";
import { interpolate } from "@/lib/format";
import type { UserRole } from "@/store/auth/types";
import { ASSIGNABLE_ROLES, type AssignableRole, type Invite, type Member } from "@/store/team/types";
import { DataTable, type Column } from "./DataTable";

/** A row is a signed-up member or a pending invite (Figma shows both in one table). */
export type TeamRow = { kind: "member"; id: string; member: Member } | { kind: "invite"; id: string; invite: Invite };

/** "Active now" window — the backend refreshes last_seen_at at most every 5 minutes. */
const ACTIVE_NOW_MS = 6 * 60_000;

type T = Dictionary["admin"]["team"];

/** Scope column: what this member can reach ("Everything", "Blog, Projects", "Read only"…). */
export function scopeLabel(role: UserRole, scope: Member["scope"], t: T): string {
  if (role === "owner") return t.scope.everything;
  if (role === "admin") return t.scope.allButSettings;
  if (role === "viewer") return t.scope.readOnly;
  return scope && scope.length > 0 ? scope.map((area) => t.areas[area]).join(", ") : t.scope.allContent;
}

/** Figma: Admin · Team & Roles → Members table (Member · Role · Status · Last active · Scope). */
export function MembersTable({
  rows,
  locale,
  t,
  roles,
  canManage,
  currentUserId,
  onChangeRole,
  onManage,
  onResend,
  onRevoke,
}: {
  rows: TeamRow[];
  locale: Locale;
  t: T;
  roles: Dictionary["auth"]["roles"];
  canManage: boolean;
  currentUserId: string | undefined;
  onChangeRole: (member: Member, role: AssignableRole) => void;
  onManage: (member: Member) => void;
  onResend: (invite: Invite) => void;
  onRevoke: (invite: Invite) => void;
}) {
  const roleOptions = ASSIGNABLE_ROLES.map((r) => ({ value: r as UserRole, label: roles[r] }));

  const columns: Column<TeamRow>[] = [
    {
      key: "member",
      header: t.members.columns.member,
      cell: (row) =>
        row.kind === "member" ? (
          <div className={`flex items-center gap-3 ${row.member.status === "disabled" ? "opacity-60" : ""}`}>
            <Avatar name={row.member.name} size={40} />
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="flex items-center gap-2 text-label-m text-paper-50">
                {row.member.name}
                {row.member.id === currentUserId && (
                  <span className="rounded-full border border-ink-600 px-2 py-px text-label-s text-ink-300">{t.you}</span>
                )}
              </p>
              <p className="text-body-s text-ink-400">{row.member.email}</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Avatar name="" size={40} pending />
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-label-m text-paper-50">{row.invite.email}</p>
              <p className="text-body-s text-ink-400">
                {interpolate(row.invite.status === "expired" ? t.invites.sentExpired : t.invites.sent, {
                  date: formatShortDate(row.invite.createdAt, locale),
                  when: formatRelative(row.invite.expiresAt, locale),
                })}
              </p>
            </div>
          </div>
        ),
    },
    {
      key: "role",
      header: t.members.columns.role,
      cell: (row) => {
        if (row.kind === "invite") return <RoleBadge role={row.invite.role}>{roles[row.invite.role]}</RoleBadge>;
        const { member } = row;
        const editable = canManage && member.role !== "owner" && member.id !== currentUserId;
        return editable ? (
          <RoleSelect
            value={member.role}
            options={roleOptions}
            label={interpolate(t.members.roleOf, { name: member.name })}
            onValueChange={(role) => onChangeRole(member, role as AssignableRole)}
          />
        ) : (
          <RoleBadge role={member.role}>{roles[member.role]}</RoleBadge>
        );
      },
    },
    {
      key: "status",
      header: t.members.columns.status,
      cell: (row) => {
        const key = row.kind === "member" ? row.member.status : row.invite.status === "expired" ? "expired" : "invited";
        return <Badge status={memberStatusBadge[key]}>{t.status[key]}</Badge>;
      },
    },
    {
      key: "lastActive",
      header: t.members.columns.lastActive,
      cell: (row) => {
        if (row.kind === "invite" || !row.member.lastSeenAt) return <span className="text-ink-400">—</span>;
        const recent = Date.now() - new Date(row.member.lastSeenAt).getTime() < ACTIVE_NOW_MS;
        return recent ? t.activeNow : formatRelative(row.member.lastSeenAt, locale);
      },
    },
    {
      key: "scope",
      header: t.members.columns.scope,
      cell: (row) =>
        row.kind === "member" ? scopeLabel(row.member.role, row.member.scope, t) : scopeLabel(row.invite.role, row.invite.scope, t),
    },
  ];

  if (canManage) {
    columns.push({
      key: "actions",
      header: t.invites.columns.actions,
      hideHeader: true,
      className: "text-right",
      cell: (row) => {
        if (row.kind === "invite") {
          return (
            <span className="inline-flex items-center gap-4 text-label-s">
              <button type="button" onClick={() => onResend(row.invite)} className="text-indigo-ink transition-colors hover:text-indigo-ink">
                {t.invites.resend}
              </button>
              <button type="button" onClick={() => onRevoke(row.invite)} className="text-coral-500 transition-colors hover:text-coral-500/80">
                {t.invites.revoke}
              </button>
            </span>
          );
        }
        const { member } = row;
        if (member.role === "owner" || member.id === currentUserId) return null;
        return (
          <IconButton label={interpolate(t.members.manage, { name: member.name })} onClick={() => onManage(member)} className="-my-2">
            <MoreIcon size={18} />
          </IconButton>
        );
      },
    });
  }

  return <DataTable columns={columns} rows={rows} rowKey={(r) => `${r.kind}:${r.id}`} caption={t.members.caption} />;
}
