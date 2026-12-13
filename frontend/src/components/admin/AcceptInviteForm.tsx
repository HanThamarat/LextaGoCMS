"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Spinner } from "@/components/ui/Spinner";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { interpolate } from "@/lib/format";
import { lastSignIn } from "@/lib/lastSignIn";
import { adminPaths } from "@/lib/site";
import { acceptInviteSchema, type AcceptInviteValues } from "@/lib/validation/team";
import { useAcceptInviteMutation, useVerifyInviteQuery } from "@/store/auth/authApi";
import { AuthFormHeader } from "./AuthFormHeader";

/**
 * `/[lang]/admin/accept-invite?token=…` — the page behind the emailed invite link.
 * Checks the link, greets the invitee, then creates the account and signs them straight in.
 * Render inside <Suspense> (uses useSearchParams).
 */
export function AcceptInviteForm({ t, locale }: { t: Dictionary["auth"]; locale: Locale }) {
  const token = useSearchParams().get("token") ?? "";
  const { data: invite, isLoading, error } = useVerifyInviteQuery(token, { skip: !token });
  const i = t.invite;

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 text-label-m text-ink-300">
        <Spinner className="text-indigo-ink" />
        {i.checking}
      </div>
    );
  }

  if (!token || error || !invite) {
    return (
      <div className="flex flex-col gap-6">
        <AuthFormHeader eyebrow={i.eyebrow} title={i.invalidTitle} subtitle={i.invalidBody} />
        {error && toApiError(error).code !== "invalid_invite_token" && (
          <Notice tone="error">{errorMessage(t.errors, toApiError(error).code)}</Notice>
        )}
        <Button href={adminPaths.signIn(locale)} className="w-full justify-between">
          {i.toSignIn}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <AuthFormHeader
        eyebrow={i.eyebrow}
        title={i.title}
        subtitle={interpolate(i.subtitle, { inviter: invite.invitedByName, role: t.roles[invite.role] })}
      />
      <AcceptForm token={token} email={invite.email} t={t} locale={locale} />
    </div>
  );
}

function AcceptForm({ token, email, t, locale }: { token: string; email: string; t: Dictionary["auth"]; locale: Locale }) {
  const router = useRouter();
  const i = t.invite;
  const [acceptInvite, { isLoading, error }] = useAcceptInviteMutation();
  const schema = useMemo(() => acceptInviteSchema(t.validation), [t.validation]);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AcceptInviteValues>({ resolver: zodResolver(schema), defaultValues: { name: "", password: "", confirm: "" } });

  const onSubmit = handleSubmit(async ({ name, password }) => {
    const result = await acceptInvite({ token, name, password });
    if ("error" in result) return; // shown below from the mutation state
    lastSignIn.set(result.data.user.name);
    router.replace(adminPaths.home(locale));
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <Input label={i.email} value={email} readOnly disabled autoComplete="email" />
      <Input label={i.name} autoComplete="name" autoFocus error={errors.name?.message} {...register("name")} />
      <PasswordInput
        label={i.password}
        autoComplete="new-password"
        showLabel={t.password.show}
        hideLabel={t.password.hide}
        error={errors.password?.message}
        {...register("password")}
      />
      <PasswordInput
        label={i.confirm}
        autoComplete="new-password"
        showLabel={t.password.show}
        hideLabel={t.password.hide}
        error={errors.confirm?.message}
        {...register("confirm")}
      />
      {error && <Notice tone="error">{errorMessage(t.errors, toApiError(error).code)}</Notice>}
      <Button type="submit" disabled={isLoading} className="w-full justify-between" icon={isLoading ? <Spinner /> : undefined}>
        {isLoading ? i.submitting : i.submit}
      </Button>
    </form>
  );
}
