import type { Metadata } from "next";
import { AuthAltLink } from "@/components/admin/AuthAltLink";
import { AuthFormHeader } from "@/components/admin/AuthFormHeader";
import { ForgotPasswordForm } from "@/components/admin/ForgotPasswordForm";
import { getDictionary, getLocale } from "@/i18n/getDictionary";
import { adminPaths } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { auth } = await getDictionary();
  return { title: auth.forgot.metaTitle };
}

export default async function ForgotPasswordPage() {
  const [{ auth: t }, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <>
      <AuthFormHeader eyebrow={t.forgot.eyebrow} title={t.forgot.title} subtitle={t.forgot.subtitle} />
      <ForgotPasswordForm t={t} locale={locale} />
      <AuthAltLink label={t.forgot.backToSignIn} href={adminPaths.signIn(locale)} />
    </>
  );
}
