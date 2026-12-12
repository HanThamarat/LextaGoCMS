import type { Metadata } from "next";
import { WorkCalendarView } from "@/components/admin/work/WorkCalendarView";
import { getDictionary, getLocale } from "@/i18n/getDictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { admin } = await getDictionary();
  return { title: admin.meta.work };
}

/** Project workspace · calendar across all projects. */
export default async function WorkCalendarPage() {
  const [{ admin }, locale] = await Promise.all([getDictionary(), getLocale()]);
  return <WorkCalendarView locale={locale} t={admin} />;
}
