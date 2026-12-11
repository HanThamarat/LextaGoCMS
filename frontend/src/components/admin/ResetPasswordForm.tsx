"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Spinner } from "@/components/ui/Spinner";
import { TextLink } from "@/components/ui/TextLink";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { adminPaths } from "@/lib/site";
import { resetPasswordSchema, type ResetPasswordValues } from "@/lib/validation/auth";
import { useResetPasswordMutation } from "@/store/auth/authApi";

/** Opened from the emailed link `/[lang]/admin/reset-password?token=…`. */
export function ResetPasswordForm({ t, locale }: { t: Dictionary["auth"]; locale: Locale }) {
  const [resetPassword, { isLoading, isSuccess, error }] = useResetPasswordMutation();
  const schema = useMemo(() => resetPasswordSchema(t.validation), [t.validation]);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordValues>({ resolver: zodResolver(schema), defaultValues: { password: "", confirm: "" } });

  // Read at submit time (not useSearchParams) so the page can be prerendered without a Suspense fallback.
  const onSubmit = handleSubmit(({ password }) => {
    const token = new URLSearchParams(window.location.search).get("token") ?? "";
    return resetPassword({ token, password });
  });

  if (isSuccess) {
    return (
      <div className="flex flex-col gap-6">
        <Notice tone="success" title={t.reset.doneTitle}>
          {t.reset.done}
        </Notice>
        <Button href={adminPaths.signIn(locale)} className="w-full justify-between">
          {t.reset.toSignIn}
        </Button>
      </div>
    );
  }

  const code = error ? toApiError(error).code : null;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <PasswordInput
        label={t.reset.password}
        autoComplete="new-password"
        showLabel={t.password.show}
        hideLabel={t.password.hide}
        error={errors.password?.message}
        {...register("password")}
      />
      <PasswordInput
        label={t.reset.confirm}
        autoComplete="new-password"
        showLabel={t.password.show}
        hideLabel={t.password.hide}
        error={errors.confirm?.message}
        {...register("confirm")}
      />
      {code && (
        <Notice tone="error">
          {errorMessage(t.errors, code)}{" "}
          {code === "invalid_reset_token" && (
            <TextLink href={adminPaths.forgotPassword(locale)}>{t.reset.requestNew}</TextLink>
          )}
        </Notice>
      )}
      <Button type="submit" disabled={isLoading} className="w-full justify-between" icon={isLoading ? <Spinner /> : undefined}>
        {isLoading ? t.reset.submitting : t.reset.submit}
      </Button>
    </form>
  );
}
