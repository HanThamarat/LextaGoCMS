import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectsView } from "@/components/admin/ProjectsView";
import { getDictionary, getLocale } from "@/i18n/getDictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { admin } = await getDictionary();
  return { title: admin.meta.projects };
}

/** Figma: Admin · Projects (CMS) (6:2146). */
export default async function AdminProjectsPage() {
  const [{ admin }, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <Suspense>
      <ProjectsView locale={locale} t={admin} />
    </Suspense>
  );
}
