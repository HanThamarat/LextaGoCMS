import type { Metadata } from "next";
import { DashboardView } from "@/components/admin/DashboardView";
import { getDictionary, getLocale } from "@/i18n/getDictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { admin } = await getDictionary();
  return { title: admin.meta.dashboard };
}

/** Figma: Admin · Dashboard (5:1370). */
export default async function AdminDashboardPage() {
  const [{ admin }, locale] = await Promise.all([getDictionary(), getLocale()]);
  return <DashboardView locale={locale} t={admin} />;
}
