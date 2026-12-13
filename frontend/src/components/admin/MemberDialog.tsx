"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/ToastProvider";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { interpolate } from "@/lib/format";
import { memberAccessSchema, type MemberAccessValues } from "@/lib/validation/team";
import { useRemoveMemberMutation, useUpdateMemberMutation } from "@/store/team/teamApi";
import { SCOPABLE_AREAS, type AssignableRole, type Member, type ScopableArea } from "@/store/team/types";
import { RoleScopePicker } from "./RoleScopePicker";

/** Areas of a member's saved scope (null / empty = the editor default: all four). */
function scopeOf(member: Member): ScopableArea[] {
  const saved = (member.scope ?? []).filter((a): a is ScopableArea => (SCOPABLE_AREAS as readonly string[]).includes(a));
  return saved.length > 0 ? saved : [...SCOPABLE_AREAS];
}

/** The "⋯" screen of a member row: change role + scope, disable / re-enable, remove. */
export function MemberDialog({
  member,
  onClose,
  t,
  roles,
  errors,
}: {
  /** null = closed. */
  member: Member | null;
  onClose: () => void;
  t: Dictionary["admin"]["team"];
  roles: Dictionary["auth"]["roles"];
  errors: Dictionary["admin"]["errors"];
}) {
  return (
    <Dialog
      open={member !== null}
      onClose={onClose}
      title={interpolate(t.member.title, { name: member?.name ?? "" })}
      closeLabel={t.member.close}
    >
      {member && <MemberForm key={member.id} member={member} t={t} roles={roles} errors={errors} onClose={onClose} />}
    </Dialog>
  );
}

function MemberForm({
  member,
  t,
  roles,
  errors,
  onClose,
}: {
  member: Member;
  t: Dictionary["admin"]["team"];
  roles: Dictionary["auth"]["roles"];
  errors: Dictionary["admin"]["errors"];
  onClose: () => void;
}) {
  const toast = useToast();
  const m = t.member;
  const schema = useMemo(() => memberAccessSchema(t.validation), [t.validation]);
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors: formErrors },
  } = useForm<MemberAccessValues>({
    resolver: zodResolver(schema),
    defaultValues: { role: member.role as AssignableRole, scope: scopeOf(member) },
  });
  const role = useWatch({ control, name: "role" });
  const scope = useWatch({ control, name: "scope" });

  const [updateMember, updateState] = useUpdateMemberMutation();
  const [removeMember, removeState] = useRemoveMemberMutation();
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const busy = updateState.isLoading || removeState.isLoading;
  const disabled = member.status === "disabled";

  useEffect(() => {
    if (!confirmRemove) return;
    const timer = setTimeout(() => setConfirmRemove(false), 4000);
    return () => clearTimeout(timer);
  }, [confirmRemove]);

  const fail = (err: unknown) => setApiError(errorMessage(errors, toApiError(err).code));

  const save = handleSubmit(async (values) => {
    setApiError(null);
    // Editors keep a custom scope unless all four areas are on (= role default → null)
    const body =
      values.role === "editor"
        ? { role: values.role, scope: values.scope.length < SCOPABLE_AREAS.length ? values.scope : null }
        : { role: values.role };
    const result = await updateMember({ id: member.id, ...body });
    if ("error" in result) return fail(result.error);
    toast.show({ tone: "success", title: interpolate(m.saved, { name: member.name }) });
    onClose();
  });

  const toggleStatus = async () => {
    setApiError(null);
    const next = disabled ? "active" : "disabled";
    const result = await updateMember({ id: member.id, status: next });
    if ("error" in result) return fail(result.error);
    toast.show({ tone: "success", title: interpolate(disabled ? m.enabledToast : m.disabledToast, { name: member.name }) });
    onClose();
  };

  const remove = async () => {
    if (!confirmRemove) return setConfirmRemove(true);
    setApiError(null);
    const result = await removeMember(member.id);
    if ("error" in result) return fail(result.error);
    toast.show({ tone: "success", title: interpolate(m.removedToast, { name: member.name }) });
    onClose();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3 rounded-lg border border-ink-700 p-4">
        <Avatar name={member.name} size={40} />
        <div className="min-w-0">
          <p className="truncate text-label-m text-paper-50">{member.name}</p>
          <p className="truncate text-body-s text-ink-400">{member.email}</p>
        </div>
      </div>

      <form onSubmit={save} noValidate className="flex flex-col gap-6">
        <RoleScopePicker
          role={role}
          scope={scope}
          onRoleChange={(next) => setValue("role", next, { shouldValidate: true })}
          onScopeChange={(next) => setValue("scope", next, { shouldValidate: true })}
          scopeError={formErrors.scope?.message}
          disabled={busy}
          t={t}
          roles={roles}
        />
        {apiError && <Notice tone="error">{apiError}</Notice>}
        <Button type="submit" size="md" disabled={busy} icon={updateState.isLoading ? <Spinner /> : undefined} className="self-end">
          {updateState.isLoading ? m.saving : m.save}
        </Button>
      </form>

      <div className="flex flex-col gap-4 border-t border-ink-700 pt-5">
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={toggleStatus}
            disabled={busy}
            className="self-start text-label-m text-paper-50 transition-colors hover:text-indigo-ink disabled:opacity-50"
          >
            {disabled ? m.enable : m.disable}
          </button>
          {!disabled && <p className="text-body-s text-ink-400">{m.statusHint}</p>}
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className={cn(
              "self-start text-label-m transition-colors disabled:opacity-50",
              confirmRemove ? "text-coral-500" : "text-ink-300 hover:text-coral-500",
            )}
          >
            {confirmRemove ? m.confirmRemove : m.remove}
          </button>
          <p className="text-body-s text-ink-400">{m.removeHint}</p>
        </div>
      </div>
    </div>
  );
}
