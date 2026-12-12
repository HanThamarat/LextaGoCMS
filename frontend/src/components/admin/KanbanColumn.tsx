import type { DragEvent, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Lime line showing where a dragged card will land. */
export function DropIndicator() {
  return <div aria-hidden className="-my-1 h-0.5 rounded-full bg-lime-400" />;
}

/**
 * Figma: Kanban column (267 wide, r28, border ink-700): dot + title + count chip, cards, optional footer.
 * Pure layout + drop-target wiring — the board owns the drag state.
 */
export function KanbanColumn({
  stage,
  title,
  count,
  dotClassName,
  highlighted = false,
  emptyLabel,
  children,
  footer,
  onDragOver,
  onDragLeave,
  onDrop,
}: {
  stage: string;
  title: string;
  count: number;
  dotClassName: string;
  /** A card is being dragged over this column. */
  highlighted?: boolean;
  /** Shown when the column has no cards. */
  emptyLabel: string;
  children: ReactNode;
  footer?: ReactNode;
  onDragOver?: (e: DragEvent<HTMLElement>) => void;
  onDragLeave?: (e: DragEvent<HTMLElement>) => void;
  onDrop?: (e: DragEvent<HTMLElement>) => void;
}) {
  return (
    <section
      aria-label={title}
      data-stage={stage}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        "flex min-w-0 flex-col gap-4 compact:gap-3 self-start rounded-xl border bg-ink-900/40 p-3.5 compact:p-2.5 transition-colors",
        highlighted ? "border-lime-400/60" : "border-ink-700",
      )}
    >
      <header className="flex items-center gap-2.5 px-1.5 pt-1">
        <span aria-hidden className={cn("size-2 rounded-full", dotClassName)} />
        <h2 className="text-label-m text-paper-50">{title}</h2>
        <span className="grid h-5.5 min-w-6 place-items-center rounded-full bg-ink-800 px-1.5 text-label-s text-ink-300 tabular-nums">
          {count}
        </span>
      </header>
      <div className="flex min-h-12 flex-col gap-3 compact:gap-2">
        {count === 0 && !highlighted ? (
          <p className="rounded-lg border border-dashed border-ink-700 px-4 py-5 text-center text-body-s text-ink-500">{emptyLabel}</p>
        ) : null}
        {children}
      </div>
      {footer}
    </section>
  );
}
