import type { Metadata } from "next";
import { SettingsView } from "@/components/admin/SettingsView";
import { getDictionary, getLocale } from "@/i18n/getDictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { admin } = await getDictionary();
  return { title: admin.meta.settings };
}

/** Personal preferences (language). Open to every signed-in role. */
export default async function AdminSettingsPage() {
  const [{ admin }, locale] = await Promise.all([getDictionary(), getLocale()]);
  return <SettingsView locale={locale} t={admin} />;
}
