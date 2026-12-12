import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkProjectView } from "@/components/admin/work/WorkProjectView";
import { getDictionary, getLocale } from "@/i18n/getDictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { admin } = await getDictionary();
  return { title: admin.meta.work };
}

/** One sample id so the build can prerender the shell; the project itself is fetched in the browser. */
export function generateStaticParams() {
  return [{ id: "new" }];
}

/** Project workspace · one project's calendar. `params` is read inside <Suspense> (cacheComponents). */
export default function WorkProjectCalendarPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense>
      <Project params={params} />
    </Suspense>
  );
}

async function Project({ params }: { params: Promise<{ id: string }> }) {
  const [{ admin }, locale, { id }] = await Promise.all([getDictionary(), getLocale(), params]);
  return <WorkProjectView locale={locale} t={admin} id={id} view="calendar" />;
}
