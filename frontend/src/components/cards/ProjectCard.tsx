import type { Accent } from "@/data/home";
import { cn } from "@/lib/cn";
import { ClipReveal } from "@/components/motion/ClipReveal";
import { Tag } from "@/components/ui/Tag";

const accentBg: Record<Accent, string> = {
  indigo: "bg-indigo-500",
  coral: "bg-coral-500",
  mint: "bg-mint-500",
  lime: "bg-lime-400",
};

/**
 * Figma: Card/Project (4:590) — cover mock + title, meta and tag.
 * The cover is a `view-case` cursor target (see motion/ViewCaseCursor); on touch screens
 * the static "View case" pill shows on hover instead.
 */
export function ProjectCard({
  title,
  meta,
  tag,
  accent,
  viewCaseLabel,
}: {
  title: string;
  meta: string;
  tag: string;
  accent: Accent;
  viewCaseLabel: string;
}) {
  return (
    <article className="group/project flex flex-col gap-4">
      <ClipReveal className="overflow-hidden rounded-xl">
      <div data-cursor="view-case" className="relative aspect-[625/380] overflow-hidden rounded-xl bg-ink-800 [perspective:1200px]">
        <div
          aria-hidden
          className="absolute inset-[13%_15%_5%_10%] flex overflow-hidden rounded-md border border-ink-700 bg-ink-900 transition-transform duration-[800ms] ease-out-expo group-hover/project:[transform:rotateX(4deg)_rotateY(-4deg)_scale(1.02)]"
        >
          <div className={cn("w-[20%]", accentBg[accent])} />
          <div className="flex flex-1 flex-col gap-[8%] p-[4%]">
            <div className="grid grid-cols-3 gap-[4%]">
              <span className="aspect-[2.5] rounded-md bg-lime-400" />
              <span className="aspect-[2.5] rounded-md bg-ink-800" />
              <span className="aspect-[2.5] rounded-md bg-ink-800" />
            </div>
            <svg viewBox="0 0 260 70" fill="none" className="w-full">
              <path d="M4 66 L52 42 L100 54 L150 20 L196 32 L256 4" stroke="#7f72ff" strokeWidth="2.5" />
            </svg>
          </div>
        </div>
        <span className="pointer-events-none absolute top-[6%] right-[18%] rounded-full bg-lime-400 px-3.5 py-1.5 text-label-s text-on-lime opacity-0 transition-[opacity,translate] duration-[450ms] ease-out-expo translate-y-2 group-hover/project:translate-y-0 group-hover/project:opacity-100 pointer-fine:hidden">
          {viewCaseLabel}
        </span>
      </div>
      </ClipReveal>
      <div className="flex items-start justify-between gap-4 px-2">
        <div className="flex flex-col gap-1">
          <h3 className="text-h4 text-paper-50">{title}</h3>
          <p className="text-body-s text-ink-400">{meta}</p>
        </div>
        <Tag className="hidden sm:inline-flex">{tag}</Tag>
      </div>
    </article>
  );
}
