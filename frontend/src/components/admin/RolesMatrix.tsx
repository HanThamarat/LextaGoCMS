"use client";

import { Button } from "@/components/ui/Button";
import { CheckCircleIcon, EyeIcon, PencilIcon } from "@/components/ui/Icon";
import { Notice } from "@/components/ui/Notice";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { Spinner } from "@/components/ui/Spinner";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import type { Access } from "@/store/auth/types";
import { useRolesMatrixQuery } from "@/store/team/teamApi";
import { Panel } from "./Panel";

function AccessCell({ access, t }: { access: Access | null; t: Dictionary["admin"]["team"]["roles"] }) {
  if (access === "manage") {
    return (
      <span className="inline-flex">
        <CheckCircleIcon size={20} className="text-mint-500" />
        <span className="sr-only">{t.manage}</span>
      </span>
    );
  }
  if (access === "view") {
    return (
      <span className="inline-flex items-center gap-2 text-body-s text-ink-300">
        <EyeIcon size={16} />
        {t.view}
      </span>
    );
  }
  return (
    <span className="text-ink-500">
      <span aria-hidden>—</span>
      <span className="sr-only">{t.none}</span>
    </span>
  );
}

/** Figma: "Roles & permissions" table. Read-only — the matrix lives in the backend (`permissions.ts`). */
export function RolesMatrix({
  t,
  roles,
  errors,
  showEdit,
}: {
  t: Dictionary["admin"]["team"];
  roles: Dictionary["auth"]["roles"];
  errors: Dictionary["admin"]["errors"];
  /** Show the (not yet available) "Edit roles" button. */
  showEdit: boolean;
}) {
  const { data, isLoading, error } = useRolesMatrixQuery();
  const r = t.roles;

  return (
    <Panel
      title={r.title}
      action={
        showEdit && (
          <Button variant="secondary" size="md" arrow={false} disabled title={r.soon} icon={<PencilIcon size={15} />}>
            {r.editRoles}
          </Button>
        )
      }
    >
      <p className="-mt-3 mb-6 text-body-s text-ink-400">{r.subtitle}</p>
      {isLoading ? (
        <div className="grid place-items-center py-10">
          <Spinner className="size-5 text-indigo-400" />
        </div>
      ) : error || !data ? (
        <Notice tone="error">{errorMessage(errors, toApiError(error).code)}</Notice>
      ) : (
        <div data-lenis-prevent className="-mx-6 overflow-x-auto px-6">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <caption className="sr-only">{r.caption}</caption>
            <thead>
              <tr>
                <th scope="col" className="pb-4 text-mono-tag font-normal text-ink-400">
                  {r.area}
                </th>
                {data.roles.map(({ role }) => (
                  <th key={role} scope="col" className="pb-4 text-center font-normal">
                    <RoleBadge role={role}>{roles[role]}</RoleBadge>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.areas.map(({ area, access }) => (
                <tr key={area} className="border-t border-ink-700">
                  <th scope="row" className="py-3.5 text-body-m font-normal text-paper-50">
                    {t.areas[area]}
                  </th>
                  {data.roles.map(({ role }) => (
                    <td key={role} className="py-3.5 text-center">
                      <AccessCell access={access[role]} t={r} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
