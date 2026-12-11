import type { Metadata } from "next";
import { AuthFormHeader } from "@/components/admin/AuthFormHeader";
import { SignInForm } from "@/components/admin/SignInForm";
import { WelcomeTitle } from "@/components/admin/WelcomeTitle";
import { Notice } from "@/components/ui/Notice";
import { getDictionary, getLocale } from "@/i18n/getDictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { auth } = await getDictionary();
  return { title: auth.signIn.metaTitle };
}

/** Figma: Admin · Sign in (11:6465). */
export default async function SignInPage() {
  const [{ auth: t }, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <>
      <AuthFormHeader
        eyebrow={t.signIn.eyebrow}
        title={<WelcomeTitle title={t.signIn.title} titleNamed={t.signIn.titleNamed} />}
        subtitle={t.signIn.subtitle}
      />
      <SignInForm t={t} locale={locale} />
      <Notice>{t.signIn.notice}</Notice>
    </>
  );
}
