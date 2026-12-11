import type { Metadata } from "next";
import { LeadsView } from "@/components/admin/LeadsView";
import { getDictionary, getLocale } from "@/i18n/getDictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { admin } = await getDictionary();
  return { title: admin.meta.leads };
}

/** Figma: Admin · Leads Pipeline (6:1732). */
export default async function AdminLeadsPage() {
  const [{ admin }, locale] = await Promise.all([getDictionary(), getLocale()]);
  return <LeadsView locale={locale} t={admin} />;
}
