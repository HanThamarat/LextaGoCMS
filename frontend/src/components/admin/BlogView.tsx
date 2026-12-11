"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { StatCard } from "@/components/cards/StatCard";
import { AdminTopbar } from "@/components/layout/AdminTopbar";
import { Button } from "@/components/ui/Button";
import { InlineSelect } from "@/components/ui/InlineSelect";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import { Tabs } from "@/components/ui/Tabs";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { errorMessage, toApiError } from "@/lib/api/errors";
import { formatNumber } from "@/lib/date";
import { interpolate } from "@/lib/format";
import { adminPaths } from "@/lib/site";
import { selectCan } from "@/store/auth/authSlice";
import { useAppSelector } from "@/store/hooks";
import { useCreatePostMutation, useListPostsQuery } from "@/store/posts/postsApi";
import { useListProjectsQuery } from "@/store/projects/projectsApi";
import { POST_CATEGORIES, type PostCategory, type PostSort, type PostStatus } from "@/store/posts/types";
import { PanelEmpty } from "./Panel";
import { PostTable } from "./PostTable";

type Tab = "all" | PostStatus;

/** Figma: Admin · Blog (list) (11:6540). Views and "Leads from blog" aren't tracked yet → "Soon" cards. */
export function BlogView({ locale, t }: { locale: Locale; t: Dictionary["admin"] }) {
  const b = t.blog;
  const router = useRouter();
  const canManage = useAppSelector((s) => selectCan(s, "blog", "manage"));
  const [tab, setTab] = useState<Tab>("all");
  const [category, setCategory] = useState<"all" | PostCategory>("all");
  const [project, setProject] = useState("all");
  const [sort, setSort] = useState<PostSort>("newest");
  const { data: projects = [] } = useListProjectsQuery(); // needs projects:view; empty = the filter is hidden

  const { data, error, isLoading, refetch } = useListPostsQuery({
    ...(category === "all" ? {} : { category }),
    ...(project === "all" ? {} : { projectId: project }),
    sort,
  });
  const [createPost, createState] = useCreatePostMutation();

  const posts = data?.posts ?? [];
  const visible = tab === "all" ? posts : posts.filter((p) => p.status === tab);
  const summary = data?.summary;

  const readTime = (() => {
    if (summary?.avgReadSeconds == null) return "—";
    const minutes = Math.floor(summary.avgReadSeconds / 60);
    return interpolate(b.stats.duration, { minutes, seconds: summary.avgReadSeconds % 60 });
  })();

  /** "New post" creates a draft right away (the API needs a title) and opens it in the editor. */
  const newPost = async () => {
    const result = await createPost({ title: b.untitled });
    if ("data" in result && result.data) router.push(adminPaths.blogPost(locale, result.data.id));
  };

  const newButton = canManage && (
    <Button size="md" onClick={() => void newPost()} disabled={createState.isLoading} icon={createState.isLoading ? <Spinner /> : undefined}>
      {createState.isLoading ? b.creating : b.new}
    </Button>
  );

  return (
    <>
      <AdminTopbar title={b.title} subtitle={b.subtitle} actions={newButton} />
      <main className="flex flex-col gap-6 p-5 lg:p-8">
        <section aria-label={b.title} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label={b.stats.published}
            value={summary ? formatNumber(summary.publishedThisQuarter, locale) : "—"}
            caption={b.stats.publishedCaption}
          />
          <StatCard label={b.stats.views} value="—" muted chip={b.stats.soon} caption={b.stats.notConnected} />
          <StatCard label={b.stats.leads} value="—" muted chip={b.stats.soon} caption={b.stats.notConnected} />
          <StatCard
            label={b.stats.avgRead}
            value={readTime}
            muted={summary?.avgReadSeconds == null}
            caption={summary?.avgReadSeconds == null ? b.stats.noArticles : b.stats.perArticle}
          />
        </section>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <Tabs
            label={b.tabsLabel}
            value={tab}
            onChange={setTab}
            items={(["all", "published", "draft", "scheduled"] as const).map((value) => ({
              value,
              label: b.tabs[value],
              count: data?.counts[value],
            }))}
          />
          <div className="flex flex-wrap items-center gap-3 pb-1.5">
            <InlineSelect
              label={b.filters.category}
              value={category}
              onValueChange={(v) => setCategory(v as "all" | PostCategory)}
              options={[{ value: "all", label: b.filters.allCategories }, ...POST_CATEGORIES.map((value) => ({ value, label: b.categories[value] }))]}
            />
            {projects.length > 0 && (
              <InlineSelect
                label={b.filters.project}
                value={project}
                onValueChange={setProject}
                options={[{ value: "all", label: b.filters.allProjects }, ...projects.map((p) => ({ value: p.id, label: p.title }))]}
              />
            )}
            <InlineSelect
              label={b.filters.sort}
              value={sort}
              onValueChange={(v) => setSort(v as PostSort)}
              options={[
                { value: "newest", label: b.filters.newest },
                { value: "oldest", label: b.filters.oldest },
              ]}
            />
          </div>
        </div>

        {createState.error ? <Notice tone="error">{errorMessage(t.errors, toApiError(createState.error).code)}</Notice> : null}

        {isLoading ? (
          <div className="grid place-items-center py-20">
            <Spinner className="size-6 text-indigo-400" />
          </div>
        ) : error ? (
          <Notice tone="error" title={b.loadError}>
            <span className="flex flex-wrap items-center gap-3">
              {errorMessage(t.errors, toApiError(error).code)}
              <button type="button" onClick={refetch} className="text-label-s text-indigo-300 underline underline-offset-4">
                {t.retry}
              </button>
            </span>
          </Notice>
        ) : visible.length === 0 ? (
          <PanelEmpty action={tab === "all" && category === "all" && project === "all" ? newButton || undefined : undefined}>
            {tab === "all" && category === "all" && project === "all" ? b.empty : b.emptyFiltered}
          </PanelEmpty>
        ) : (
          <PostTable posts={visible} locale={locale} t={b} />
        )}
      </main>
    </>
  );
}
