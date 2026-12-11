"use client";

import { useState, type DragEvent } from "react";
import { LeadCard } from "@/components/cards/LeadCard";
import { stageDot } from "@/data/admin";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { formatRelative } from "@/lib/date";
import { formatPrice, interpolate } from "@/lib/format";
import type { Lead, LeadStage } from "@/store/leads/types";
import { DropIndicator, KanbanColumn } from "./KanbanColumn";

/** Where the dragged card would land: column + index among that column's other cards. */
type Over = { stage: LeadStage; index: number };

/** First non-empty line of the notes (the card's right-hand text), else "2h ago". */
const cardNote = (lead: Lead, locale: Locale) => lead.notes?.split("\n").find((l) => l.trim())?.trim() ?? formatRelative(lead.createdAt, locale);

/**
 * Figma: Kanban (drag & drop). Native HTML5 drag between columns (and within one when `reorderable`).
 * Moves are optimistic in the store; the editor's Stage select is the keyboard / touch alternative.
 */
export function LeadsBoard({
  leads,
  stages,
  canManage,
  reorderable,
  locale,
  t,
  onOpen,
  onAdd,
  onMove,
}: {
  leads: Lead[];
  stages: readonly LeadStage[];
  canManage: boolean;
  /** Exact in-column positions only make sense when no source filter hides cards. */
  reorderable: boolean;
  locale: Locale;
  t: Dictionary["admin"];
  onOpen: (lead: Lead) => void;
  onAdd: (stage: LeadStage) => void;
  onMove: (id: string, stage: LeadStage, index?: number) => void;
}) {
  const l = t.leads;
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<Over | null>(null);
  const dragged = dragId ? leads.find((x) => x.id === dragId) : undefined;

  const reset = () => {
    setDragId(null);
    setOver(null);
  };

  const dropTarget = (e: DragEvent<HTMLElement>, stage: LeadStage): Over => {
    if (!reorderable) return { stage, index: 0 };
    // Index = how many of the column's other cards sit above the pointer
    const cards = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-lead-id]")].filter((el) => el.dataset.leadId !== dragId);
    const index = cards.filter((el) => {
      const r = el.getBoundingClientRect();
      return e.clientY > r.top + r.height / 2;
    }).length;
    return { stage, index };
  };

  return (
    <div
      data-lenis-prevent
      className="grid auto-cols-[minmax(250px,1fr)] grid-flow-col gap-5 overflow-x-auto pb-2 lg:[grid-auto-columns:minmax(0,1fr)]"
    >
      {stages.map((stage) => {
        const cards = leads.filter((x) => x.stage === stage);
        const here = over?.stage === stage ? over : null;
        // Dropping a card back where it already is (no filter) is a no-op, so don't promise a move
        const target = dragged && !(dragged.stage === stage && !reorderable) ? here : null;
        let seen = 0;
        return (
          <KanbanColumn
            key={stage}
            stage={stage}
            title={l.columns[stage]}
            count={cards.length}
            dotClassName={stageDot[stage]}
            highlighted={!!target}
            emptyLabel={l.emptyColumn}
            onDragOver={
              canManage && dragId
                ? (e) => {
                    e.preventDefault();
                    const next = dropTarget(e, stage);
                    if (!over || over.stage !== next.stage || over.index !== next.index) setOver(next);
                  }
                : undefined
            }
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null);
            }}
            onDrop={
              canManage && dragId
                ? (e) => {
                    e.preventDefault();
                    const drop = dropTarget(e, stage);
                    const moved = dragged;
                    reset();
                    if (!moved || (moved.stage === stage && !reorderable)) return;
                    onMove(moved.id, stage, reorderable ? drop.index : undefined);
                  }
                : undefined
            }
            footer={
              stage === "new" && canManage ? (
                <button
                  type="button"
                  onClick={() => onAdd(stage)}
                  className="h-11 rounded-lg border border-dashed border-ink-600 text-label-s text-ink-300 transition-colors hover:border-ink-500 hover:bg-ink-800 hover:text-paper-50 focus-visible:outline-2 focus-visible:outline-indigo-400"
                >
                  {l.addInColumn}
                </button>
              ) : undefined
            }
          >
            {cards.map((lead) => {
              const isDragged = lead.id === dragId;
              const indicator = target && !isDragged && target.index === seen;
              if (!isDragged) seen++;
              return (
                <div key={lead.id} className="contents">
                  {indicator && <DropIndicator />}
                  <LeadCard
                    lead={lead}
                    sourceLabel={t.sources[lead.source]}
                    budget={lead.budget !== null ? formatPrice(lead.budget, locale) : "—"}
                    note={cardNote(lead, locale)}
                    openLabel={interpolate(l.open, { name: lead.name })}
                    dragging={isDragged}
                    draggable={canManage}
                    onOpen={() => onOpen(lead)}
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", lead.id);
                      setDragId(lead.id);
                    }}
                    onDragEnd={reset}
                  />
                </div>
              );
            })}
            {target && target.index >= seen && <DropIndicator />}
          </KanbanColumn>
        );
      })}
    </div>
  );
}
