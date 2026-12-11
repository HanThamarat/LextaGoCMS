"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { interpolate } from "@/lib/format";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/lib/validation/auth";
import { useForgotPasswordMutation } from "@/store/auth/authApi";

/** "Forgot password?" — asks the API to send a reset link. Same success message whether or not the email exists. */
export function ForgotPasswordForm({ t, locale }: { t: Dictionary["auth"]; locale: Locale }) {
  const [requestReset, { isLoading, isSuccess, error, originalArgs }] = useForgotPasswordMutation();
  const schema = useMemo(() => forgotPasswordSchema(t.validation), [t.validation]);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(schema), defaultValues: { email: "" } });

  if (isSuccess) {
    return (
      <Notice tone="success" title={t.forgot.sentTitle}>
        {interpolate(t.forgot.sent, { email: originalArgs?.email ?? "" })}
      </Notice>
    );
  }

  return (
    <form onSubmit={handleSubmit((values) => requestReset({ ...values, locale }))} noValidate className="flex flex-col gap-6">
      <Input
        label={t.signIn.email}
        type="email"
        autoComplete="username"
        placeholder={t.signIn.emailPlaceholder}
        error={errors.email?.message}
        {...register("email")}
      />
      {error && <Notice tone="error">{errorMessage(t.errors, toApiError(error).code)}</Notice>}
      <Button type="submit" disabled={isLoading} className="w-full justify-between" icon={isLoading ? <Spinner /> : undefined}>
        {isLoading ? t.forgot.submitting : t.forgot.submit}
      </Button>
    </form>
  );
}
