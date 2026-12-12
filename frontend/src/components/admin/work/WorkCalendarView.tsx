"use client";

import { AdminTopbar } from "@/components/layout/AdminTopbar";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { WorkCalendar } from "./WorkCalendar";

/** Calendar page across every project (the project-scoped one lives inside WorkProjectView). */
export function WorkCalendarView({ locale, t }: { locale: Locale; t: Dictionary["admin"] }) {
  return (
    <>
      <AdminTopbar title={t.work.calendar.title} subtitle={t.work.calendar.subtitle} />
      <main className="p-5 lg:p-8 compact:p-4 compact:lg:p-5">
        <WorkCalendar locale={locale} t={t.work} errors={t.errors} retry={t.retry} editorLabels={t.blog.editor} />
      </main>
    </>
  );
}
