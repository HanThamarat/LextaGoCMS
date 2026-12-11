import type { Metadata } from "next";
import { AuthAltLink } from "@/components/admin/AuthAltLink";
import { AuthFormHeader } from "@/components/admin/AuthFormHeader";
import { ResetPasswordForm } from "@/components/admin/ResetPasswordForm";
import { getDictionary, getLocale } from "@/i18n/getDictionary";
import { adminPaths } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { auth } = await getDictionary();
  return { title: auth.reset.metaTitle };
}

export default async function ResetPasswordPage() {
  const [{ auth: t }, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <>
      <AuthFormHeader eyebrow={t.reset.eyebrow} title={t.reset.title} subtitle={t.reset.subtitle} />
      <ResetPasswordForm t={t} locale={locale} />
      <AuthAltLink label={t.forgot.backToSignIn} href={adminPaths.signIn(locale)} />
    </>
  );
}
