"use client";

import type { DragEvent, KeyboardEvent } from "react";
import { MoreIcon } from "@/components/ui/Icon";
import { SourceTag } from "@/components/ui/SourceTag";
import { cn } from "@/lib/cn";
import type { Lead } from "@/store/leads/types";

/**
 * Figma: Lead card (Admin · Leads Pipeline, 241 wide, r20): source tag + ⋯, client name (H4), service (Body/S),
 * divider, budget left · note / relative time right. The whole card opens the editor; with `draggable`
 * it can be dragged to another column (the editor's Stage select is the keyboard / touch route).
 */
export function LeadCard({
  lead,
  sourceLabel,
  budget,
  note,
  openLabel,
  dragging = false,
  draggable = false,
  onOpen,
  onDragStart,
  onDragEnd,
}: {
  lead: Lead;
  sourceLabel: string;
  /** Pre-formatted budget ("฿45,000") or "—". */
  budget: string;
  /** Right-hand line: first line of the notes, or "2h ago". */
  note: string;
  openLabel: string;
  dragging?: boolean;
  draggable?: boolean;
  onOpen: () => void;
  onDragStart?: (e: DragEvent<HTMLElement>) => void;
  onDragEnd?: () => void;
}) {
  const onKey = (e: KeyboardEvent) => {
    if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onOpen();
    }
  };
  return (
    <article
      data-lead-id={lead.id}
      tabIndex={0}
      aria-label={openLabel}
      draggable={draggable}
      onClick={onOpen}
      onKeyDown={onKey}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-ink-700 bg-ink-900 p-4 text-left transition-[border-color,opacity] outline-none",
        "hover:border-ink-600 focus-visible:border-indigo-500",
        draggable && "cursor-grab active:cursor-grabbing",
        dragging && "opacity-40",
      )}
    >
      <div className="flex items-center justify-between">
        <SourceTag source={lead.source} label={sourceLabel} />
        <MoreIcon size={18} aria-hidden className="text-ink-400" />
      </div>
      <div className="flex flex-col gap-0.5">
        <h3 className="line-clamp-1 text-h4 text-paper-50">{lead.name}</h3>
        <p className="line-clamp-1 text-body-s text-ink-300">{lead.scope}</p>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-ink-700 pt-3 text-body-s">
        <span className="font-medium text-paper-50 tabular-nums">{budget}</span>
        <span className="line-clamp-1 text-right text-ink-400">{note}</span>
      </div>
    </article>
  );
}
