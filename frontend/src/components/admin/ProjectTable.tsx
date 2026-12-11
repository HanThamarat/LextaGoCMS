"use client";

import { Reorder, useDragControls } from "motion/react";
import { useState, type KeyboardEvent } from "react";
import { Badge } from "@/components/ui/Badge";
import { GripIcon } from "@/components/ui/Icon";
import { Toggle } from "@/components/ui/Toggle";
import { projectStatusBadge } from "@/data/admin";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { cn } from "@/lib/cn";
import { interpolate } from "@/lib/format";
import { pick } from "@/lib/localized";
import type { Project } from "@/store/projects/types";
import { ProjectThumb } from "./ProjectThumb";

const GRID = "grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-x-4 md:grid-cols-[28px_minmax(0,1fr)_150px_130px_88px]";

/**
 * Figma Projects table: drag handle · thumbnail + title/subtitle · category · status · featured toggle.
 * Drag (or ↑/↓ on the handle) reorders when `reorderable`; the row opens the edit drawer.
 */
export function ProjectTable({
  projects,
  reorderable,
  canManage,
  selectedId,
  locale,
  t,
  onOpen,
  onToggleFeatured,
  onReorder,
}: {
  projects: Project[];
  reorderable: boolean;
  canManage: boolean;
  selectedId: string | null;
  locale: Locale;
  t: Dictionary["admin"]["projects"];
  onOpen: (project: Project) => void;
  onToggleFeatured: (project: Project, featured: boolean) => void;
  onReorder: (ids: string[]) => void;
}) {
  // Local order only while dragging; otherwise the server order (cache is updated optimistically)
  const [dragOrder, setDragOrder] = useState<string[] | null>(null);
  const byId = new Map(projects.map((p) => [p.id, p]));
  const order = dragOrder ?? projects.map((p) => p.id);

  const commit = (ids: string[]) => {
    setDragOrder(null);
    if (ids.join() !== projects.map((p) => p.id).join()) onReorder(ids);
  };

  const moveWithKeys = (e: KeyboardEvent, index: number) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const to = index + (e.key === "ArrowUp" ? -1 : 1);
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    [next[index], next[to]] = [next[to]!, next[index]!];
    commit(next);
    // keep focus on the moved handle after re-render
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-handle="${next[to]}"]`)?.focus());
  };

  return (
    <div className="rounded-lg border border-ink-700 bg-ink-900 p-4 sm:p-5">
      <div aria-hidden className={cn(GRID, "px-3 pb-3 text-mono-tag text-ink-400")}>
        <span />
        <span>{t.columns.project}</span>
        <span className="hidden md:block">{t.columns.category}</span>
        <span className="hidden md:block">{t.columns.status}</span>
        <span className="text-right md:text-left">{t.columns.featured}</span>
      </div>
      <Reorder.Group as="ul" axis="y" values={order} onReorder={setDragOrder} className="flex flex-col">
        {order.map((id, index) => {
          const project = byId.get(id);
          if (!project) return null;
          return (
            <ProjectRow
              key={id}
              project={project}
              index={index}
              reorderable={reorderable && canManage}
              canManage={canManage}
              selected={selectedId === id}
              locale={locale}
              t={t}
              onOpen={onOpen}
              onToggleFeatured={onToggleFeatured}
              onDragEnd={() => commit(dragOrder ?? order)}
              onHandleKey={moveWithKeys}
            />
          );
        })}
      </Reorder.Group>
    </div>
  );
}

function ProjectRow({
  project,
  index,
  reorderable,
  canManage,
  selected,
  locale,
  t,
  onOpen,
  onToggleFeatured,
  onDragEnd,
  onHandleKey,
}: {
  project: Project;
  index: number;
  reorderable: boolean;
  canManage: boolean;
  selected: boolean;
  locale: Locale;
  t: Dictionary["admin"]["projects"];
  onOpen: (project: Project) => void;
  onToggleFeatured: (project: Project, featured: boolean) => void;
  onDragEnd: () => void;
  onHandleKey: (e: KeyboardEvent, index: number) => void;
}) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={project.id}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDragEnd}
      className={cn(
        GRID,
        "relative rounded-md border-t border-ink-700 px-3 py-3 first:border-t-0 transition-colors",
        selected ? "bg-indigo-500/12" : "hover:bg-ink-800/60",
      )}
    >
      {reorderable ? (
        <button
          type="button"
          data-handle={project.id}
          aria-label={interpolate(t.dragHandle, { title: project.title })}
          onPointerDown={(e) => controls.start(e)}
          onKeyDown={(e) => onHandleKey(e, index)}
          className="relative z-10 grid h-10 w-7 cursor-grab touch-none place-items-center rounded-sm text-ink-500 hover:text-ink-200 active:cursor-grabbing"
        >
          <GripIcon size={16} />
        </button>
      ) : (
        <span aria-hidden className="grid h-10 w-7 place-items-center text-ink-700">
          <GripIcon size={16} />
        </span>
      )}

      <button
        type="button"
        onClick={() => onOpen(project)}
        aria-label={interpolate(t.edit, { title: project.title })}
        className="flex min-w-0 items-center gap-4 rounded-sm text-left after:absolute after:inset-0 after:content-['']"
      >
        <ProjectThumb coverUrl={project.coverUrl} accent={project.accent} className="h-11 w-16 shrink-0 rounded-sm" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-label-m text-paper-50">{project.title}</span>
          <span className="truncate text-body-s text-ink-400">{pick(project.subtitle, locale)}</span>
        </span>
      </button>

      <span className="hidden truncate text-body-s text-ink-200 md:block">{pick(project.category, locale)}</span>
      <span className="hidden md:block">
        <Badge status={projectStatusBadge[project.status]}>{t.status[project.status]}</Badge>
      </span>
      <span className="relative z-10 flex justify-end md:justify-start">
        <Toggle
          aria-label={interpolate(t.featuredLabel, { title: project.title })}
          checked={project.featured}
          disabled={!canManage}
          onChange={(e) => onToggleFeatured(project, e.target.checked)}
        />
      </span>
    </Reorder.Item>
  );
}
