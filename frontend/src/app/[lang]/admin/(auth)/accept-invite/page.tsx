import type { Metadata } from "next";
import { Suspense } from "react";
import { AcceptInviteForm } from "@/components/admin/AcceptInviteForm";
import { AuthAltLink } from "@/components/admin/AuthAltLink";
import { getDictionary, getLocale } from "@/i18n/getDictionary";
import { adminPaths } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { auth } = await getDictionary();
  return { title: auth.invite.metaTitle };
}

export default async function AcceptInvitePage() {
  const [{ auth: t }, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <>
      <Suspense>
        <AcceptInviteForm t={t} locale={locale} />
      </Suspense>
      <AuthAltLink label={t.forgot.backToSignIn} href={adminPaths.signIn(locale)} />
    </>
  );
}
