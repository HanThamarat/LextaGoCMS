"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { UserPlusIcon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/ToastProvider";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { interpolate } from "@/lib/format";
import { inviteSchema, type InviteFormValues } from "@/lib/validation/team";
import { useInviteMemberMutation } from "@/store/team/teamApi";
import { SCOPABLE_AREAS } from "@/store/team/types";
import { RoleScopePicker } from "./RoleScopePicker";

/** Backend error codes that belong under the email field instead of the banner. */
const EMAIL_CODES = new Set(["invalid_email", "member_exists", "invite_exists"]);

/** Figma: Admin · Team & Roles — Invite member (15:16742). */
export function InviteDialog({
  open,
  onClose,
  locale,
  t,
  roles,
  errors,
}: {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  t: Dictionary["admin"]["team"];
  roles: Dictionary["auth"]["roles"];
  errors: Dictionary["admin"]["errors"];
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t.dialog.title}
      subtitle={t.dialog.subtitle}
      icon={<UserPlusIcon size={22} />}
      closeLabel={t.dialog.close}
    >
      {/* Mounted only while open → a fresh form each time */}
      <InviteForm locale={locale} t={t} roles={roles} errors={errors} onClose={onClose} />
    </Dialog>
  );
}

function InviteForm({
  locale,
  t,
  roles,
  errors,
  onClose,
}: {
  locale: Locale;
  t: Dictionary["admin"]["team"];
  roles: Dictionary["auth"]["roles"];
  errors: Dictionary["admin"]["errors"];
  onClose: () => void;
}) {
  const toast = useToast();
  const schema = useMemo(() => inviteSchema(t.validation), [t.validation]);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors: formErrors },
  } = useForm<InviteFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", role: "editor", scope: [...SCOPABLE_AREAS] },
  });
  const [inviteMember, { isLoading }] = useInviteMemberMutation();
  const [bannerError, setBannerError] = useState<string | null>(null);
  const role = useWatch({ control, name: "role" });
  const scope = useWatch({ control, name: "scope" });

  const onSubmit = handleSubmit(async (values) => {
    setBannerError(null);
    // All four areas = the editor default, stored as "no custom scope"
    const custom = values.role === "editor" && values.scope.length < SCOPABLE_AREAS.length;
    const result = await inviteMember({
      email: values.email,
      role: values.role,
      scope: custom ? values.scope : null,
      locale,
    });
    if ("error" in result) {
      const code = toApiError(result.error).code;
      const message = errorMessage(errors, code);
      if (EMAIL_CODES.has(code)) setError("email", { message });
      else setBannerError(message);
      return;
    }
    toast.show({ tone: "success", title: interpolate(t.dialog.sent, { email: result.data.email }) });
    onClose();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <Input
        label={t.dialog.email}
        type="email"
        autoComplete="off"
        placeholder={t.dialog.emailPlaceholder}
        data-autofocus
        error={formErrors.email?.message}
        {...register("email")}
      />
      <RoleScopePicker
        role={role}
        scope={scope}
        onRoleChange={(next) => setValue("role", next, { shouldValidate: true })}
        onScopeChange={(next) => setValue("scope", next, { shouldValidate: true })}
        scopeError={formErrors.scope?.message}
        t={t}
        roles={roles}
      />
      {bannerError && <Notice tone="error">{bannerError}</Notice>}
      <div className="flex items-center justify-end gap-3">
        <Button variant="ghost" size="md" arrow={false} onClick={onClose}>
          {t.dialog.cancel}
        </Button>
        <Button type="submit" size="md" disabled={isLoading} icon={isLoading ? <Spinner /> : undefined}>
          {isLoading ? t.dialog.sending : t.dialog.send}
        </Button>
      </div>
    </form>
  );
}
