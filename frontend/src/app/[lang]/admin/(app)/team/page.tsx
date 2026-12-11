import type { Metadata } from "next";
import { TeamView } from "@/components/admin/TeamView";
import { getDictionary, getLocale } from "@/i18n/getDictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { admin } = await getDictionary();
  return { title: admin.meta.team };
}

/** Figma: Admin · Team & Roles (15:16039). The API enforces team:view / team:manage; the sidebar hides it otherwise. */
export default async function AdminTeamPage() {
  const [{ admin, auth }, locale] = await Promise.all([getDictionary(), getLocale()]);
  return <TeamView locale={locale} t={admin} roles={auth.roles} />;
}
