import type { Metadata } from "next";
import { BlogView } from "@/components/admin/BlogView";
import { getDictionary, getLocale } from "@/i18n/getDictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { admin } = await getDictionary();
  return { title: admin.meta.blog };
}

/** Figma: Admin · Blog (list) (11:6540). */
export default async function AdminBlogPage() {
  const [{ admin }, locale] = await Promise.all([getDictionary(), getLocale()]);
  return <BlogView locale={locale} t={admin} />;
}
