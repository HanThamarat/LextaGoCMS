import type { Metadata } from "next";
import { WorkProjectsView } from "@/components/admin/work/WorkProjectsView";
import { getDictionary, getLocale } from "@/i18n/getDictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { admin } = await getDictionary();
  return { title: admin.meta.work };
}

/** Project workspace · all delivery projects. */
export default async function WorkProjectsPage() {
  const [{ admin }, locale] = await Promise.all([getDictionary(), getLocale()]);
  return <WorkProjectsView locale={locale} t={admin} />;
}
