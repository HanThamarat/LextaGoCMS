"use client";

import { useId } from "react";
import { EyeIcon, PencilIcon, ShieldCheckIcon } from "@/components/ui/Icon";
import { RadioCard } from "@/components/ui/RadioCard";
import { ToggleChip } from "@/components/ui/ToggleChip";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate } from "@/lib/format";
import { ASSIGNABLE_ROLES, SCOPABLE_AREAS, SCOPABLE_ROLE, type AssignableRole, type ScopableArea } from "@/store/team/types";

const roleIcon = { admin: ShieldCheckIcon, editor: PencilIcon, viewer: EyeIcon } as const;

/**
 * Figma invite modal body: Role cards (Admin / Editor / Viewer) and, for editors, the
 * "Editor can access" chips. Controlled — used by the invite dialog and the manage-member dialog.
 */
export function RoleScopePicker({
  role,
  scope,
  onRoleChange,
  onScopeChange,
  scopeError,
  disabled,
  t,
  roles,
}: {
  role: AssignableRole;
  scope: ScopableArea[];
  onRoleChange: (role: AssignableRole) => void;
  onScopeChange: (scope: ScopableArea[]) => void;
  scopeError?: string;
  disabled?: boolean;
  t: Dictionary["admin"]["team"];
  roles: Dictionary["auth"]["roles"];
}) {
  const groupName = useId();
  const scopeLabelId = useId();
  const toggle = (area: ScopableArea) =>
    onScopeChange(scope.includes(area) ? scope.filter((a) => a !== area) : SCOPABLE_AREAS.filter((a) => a === area || scope.includes(a)));

  return (
    <div className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-3" disabled={disabled}>
        <legend className="mb-3 text-label-s text-ink-300">{t.dialog.role}</legend>
        {ASSIGNABLE_ROLES.map((r) => {
          const Icon = roleIcon[r];
          return (
            <RadioCard
              key={r}
              name={groupName}
              value={r}
              checked={role === r}
              onChange={() => onRoleChange(r)}
              icon={<Icon size={20} />}
              title={roles[r]}
              description={t.roleCards[r]}
            />
          );
        })}
      </fieldset>

      {role === SCOPABLE_ROLE && (
        <div role="group" aria-labelledby={scopeLabelId} className="flex flex-col gap-3">
          <span id={scopeLabelId} className="text-label-s text-ink-300">
            {interpolate(t.dialog.canAccess, { role: roles.editor })}
          </span>
          <div className="flex flex-wrap gap-2.5">
            {SCOPABLE_AREAS.map((area) => (
              <ToggleChip key={area} pressed={scope.includes(area)} disabled={disabled} onClick={() => toggle(area)}>
                {t.areas[area]}
              </ToggleChip>
            ))}
          </div>
          {scopeError && <p className="text-label-s text-coral-500">{scopeError}</p>}
        </div>
      )}
    </div>
  );
}
