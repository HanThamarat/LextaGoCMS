"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Spinner } from "@/components/ui/Spinner";
import { TextLink } from "@/components/ui/TextLink";
import { localeMeta, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { interpolate } from "@/lib/format";
import { lastSignIn, safeNextPath } from "@/lib/lastSignIn";
import { adminPaths } from "@/lib/site";
import { signInSchema, type SignInValues } from "@/lib/validation/auth";
import { useLoginMutation } from "@/store/auth/authApi";

/** Figma: Admin · Sign in — email, password (Show), "Keep me signed in", "Forgot password?", Sign in. */
export function SignInForm({ t, locale }: { t: Dictionary["auth"]; locale: Locale }) {
  const router = useRouter();
  const [login, { isLoading, error, reset }] = useLoginMutation();
  const schema = useMemo(() => signInSchema(t.validation), [t.validation]);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", remember: true },
  });

  const onSubmit = handleSubmit(async (values) => {
    reset();
    const result = await login(values);
    if ("error" in result) return; // shown below from the mutation state
    lastSignIn.set(result.data.user.name);
    router.replace(safeNextPath(locale) ?? adminPaths.home(locale));
  });

  const apiError = error ? toApiError(error) : null;
  const apiMessage = apiError
    ? interpolate(errorMessage(t.errors, apiError.code), {
        time: apiError.lockedUntil
          ? new Intl.DateTimeFormat(localeMeta[locale].htmlLang, { timeStyle: "short" }).format(new Date(apiError.lockedUntil))
          : "",
      })
    : null;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <Input
        label={t.signIn.email}
        type="email"
        autoComplete="username"
        placeholder={t.signIn.emailPlaceholder}
        error={errors.email?.message}
        {...register("email")}
      />
      <PasswordInput
        label={t.signIn.password}
        autoComplete="current-password"
        placeholder={t.signIn.passwordPlaceholder}
        showLabel={t.password.show}
        hideLabel={t.password.hide}
        error={errors.password?.message}
        {...register("password")}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Checkbox label={t.signIn.remember} {...register("remember")} />
        <TextLink href={adminPaths.forgotPassword(locale)}>{t.signIn.forgot}</TextLink>
      </div>
      {apiMessage && <Notice tone="error">{apiMessage}</Notice>}
      <Button
        type="submit"
        disabled={isLoading}
        className="w-full justify-between"
        icon={isLoading ? <Spinner /> : undefined}
      >
        {isLoading ? t.signIn.submitting : t.signIn.submit}
      </Button>
    </form>
  );
}
