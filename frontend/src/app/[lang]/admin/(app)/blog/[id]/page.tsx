import type { Metadata } from "next";
import { Suspense } from "react";
import { PostEditorView } from "@/components/admin/PostEditorView";
import { getDictionary, getLocale } from "@/i18n/getDictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { admin } = await getDictionary();
  return { title: admin.meta.blog };
}

/**
 * One sample id so the build can prerender the route's shell (real ids are rendered on first request). The page is a
 * client-fetched editor — nothing here depends on the id until the browser loads the post.
 */
export function generateStaticParams() {
  return [{ id: "new" }];
}

/** Figma: Admin · Blog editor (12:7563, slash menu 12:8304). `params` is read inside <Suspense> (cacheComponents). */
export default function AdminBlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, { admin }, locale] = await Promise.all([params, getDictionary(), getLocale()]);
  return <PostEditorView id={id} locale={locale} t={admin} />;
}
