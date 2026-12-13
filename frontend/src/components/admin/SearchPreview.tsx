import { SITE_HOST } from "@/lib/site";

/** Figma "Search preview" — how the post reads in search results (host › blog, title, excerpt). */
export function SearchPreview({ label, title, excerpt }: { label: string; title: string; excerpt: string }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-md bg-ink-800 p-4">
      <p className="text-mono-tag text-ink-400 uppercase">{label}</p>
      <p className="truncate text-body-s text-mint-500">{SITE_HOST} › blog</p>
      <p className="line-clamp-2 text-label-m text-indigo-ink">{title}</p>
      <p className="line-clamp-3 text-body-s text-ink-300">{excerpt}</p>
    </div>
  );
}
