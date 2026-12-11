import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { CategoryTag } from "@/components/ui/CategoryTag";
import { postStatusBadge } from "@/data/admin";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { cn } from "@/lib/cn";
import { formatShortDate } from "@/lib/date";
import { interpolate } from "@/lib/format";
import { adminPaths } from "@/lib/site";
import type { PostSummary } from "@/store/posts/types";
import { ProjectThumb } from "./ProjectThumb";

const GRID = "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 md:grid-cols-[minmax(0,1fr)_140px_120px_64px_64px_48px]";

/**
 * Figma Blog list: POST (thumbnail · title · "by author · n min read") · CATEGORY · STATUS · VIEWS · DATE · Edit.
 * The whole row opens the editor. Views aren't tracked yet, so the column shows "—".
 */
export function PostTable({ posts, locale, t }: { posts: PostSummary[]; locale: Locale; t: Dictionary["admin"]["blog"] }) {
  return (
    <div className="rounded-lg border border-ink-700 bg-ink-900 p-4 sm:p-5">
      <div aria-hidden className={cn(GRID, "px-3 pb-3 text-mono-tag text-ink-400 uppercase")}>
        <span>{t.columns.post}</span>
        <span className="hidden md:block">{t.columns.category}</span>
        <span className="hidden md:block">{t.columns.status}</span>
        <span className="hidden md:block">{t.columns.views}</span>
        <span className="hidden md:block">{t.columns.date}</span>
        <span />
      </div>
      <ul className="flex flex-col">
        {posts.map((post) => (
          <li
            key={post.id}
            className={cn(GRID, "relative rounded-md border-t border-ink-700 px-3 py-3.5 transition-colors first:border-t-0 hover:bg-ink-800/60")}
          >
            <Link
              href={adminPaths.blogPost(locale, post.id)}
              aria-label={interpolate(t.editPost, { title: post.title || t.untitled })}
              className="flex min-w-0 items-center gap-4 rounded-sm after:absolute after:inset-0 after:content-['']"
            >
              <ProjectThumb coverUrl={post.coverUrl} accent="indigo" className="h-12 w-20 shrink-0 rounded-sm" sizes="80px" />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="line-clamp-2 text-label-m text-paper-50">{post.title || t.untitled}</span>
                <span className="truncate text-body-s text-ink-400">
                  {post.project
                    ? interpolate(t.bylineProject, { author: post.authorName, minutes: post.readMinutes, project: post.project.title })
                    : interpolate(t.byline, { author: post.authorName, minutes: post.readMinutes })}
                </span>
              </span>
            </Link>
            <span className="hidden md:block">
              <CategoryTag label={t.categories[post.category]} highlight={post.category === "fastwork"} />
            </span>
            <span className="hidden md:block">
              <Badge status={postStatusBadge[post.status]}>{t.status[post.status]}</Badge>
            </span>
            <span className="hidden text-body-s text-ink-200 md:block" title={t.viewsNotTracked}>
              —
            </span>
            <span className="hidden text-body-s text-ink-400 md:block">{formatShortDate(post.publishedAt ?? post.createdAt, locale)}</span>
            <span aria-hidden className="text-right text-label-s text-indigo-300">
              {t.editLabel}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
