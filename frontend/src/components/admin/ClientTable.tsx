"use client";

import { Reorder, useDragControls } from "motion/react";
import { useState, type KeyboardEvent } from "react";
import { GripIcon } from "@/components/ui/Icon";
import { Toggle } from "@/components/ui/Toggle";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { cn } from "@/lib/cn";
import { interpolate } from "@/lib/format";
import type { Client } from "@/store/clients/types";
import { ClientLogo } from "./ClientLogo";

const GRID = "grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-x-4 md:grid-cols-[28px_minmax(0,1fr)_220px_88px]";

/** Clients list: drag handle · logo + name · link · visible toggle. Drag (or ↑/↓ on the handle) reorders. */
export function ClientTable({
  clients,
  canManage,
  selectedId,
  t,
  onOpen,
  onToggleVisible,
  onReorder,
}: {
  clients: Client[];
  canManage: boolean;
  selectedId: string | null;
  t: Dictionary["admin"]["clients"];
  onOpen: (client: Client) => void;
  onToggleVisible: (client: Client, visible: boolean) => void;
  onReorder: (ids: string[]) => void;
}) {
  const [dragOrder, setDragOrder] = useState<string[] | null>(null);
  const byId = new Map(clients.map((c) => [c.id, c]));
  const order = dragOrder ?? clients.map((c) => c.id);

  const commit = (ids: string[]) => {
    setDragOrder(null);
    if (ids.join() !== clients.map((c) => c.id).join()) onReorder(ids);
  };

  const moveWithKeys = (e: KeyboardEvent, index: number) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const to = index + (e.key === "ArrowUp" ? -1 : 1);
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    [next[index], next[to]] = [next[to]!, next[index]!];
    commit(next);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-handle="${next[to]}"]`)?.focus());
  };

  return (
    <div className="rounded-lg border border-ink-700 bg-ink-900 p-4 sm:p-5">
      <div aria-hidden className={cn(GRID, "px-3 pb-3 text-mono-tag text-ink-400")}>
        <span />
        <span>{t.columns.client}</span>
        <span className="hidden md:block">{t.columns.link}</span>
        <span className="text-right md:text-left">{t.columns.visible}</span>
      </div>
      <Reorder.Group as="ul" axis="y" values={order} onReorder={setDragOrder} className="flex flex-col">
        {order.map((id, index) => {
          const client = byId.get(id);
          if (!client) return null;
          return (
            <ClientRow
              key={id}
              client={client}
              index={index}
              canManage={canManage}
              selected={selectedId === id}
              t={t}
              onOpen={onOpen}
              onToggleVisible={onToggleVisible}
              onDragEnd={() => commit(dragOrder ?? order)}
              onHandleKey={moveWithKeys}
            />
          );
        })}
      </Reorder.Group>
    </div>
  );
}

function ClientRow({
  client,
  index,
  canManage,
  selected,
  t,
  onOpen,
  onToggleVisible,
  onDragEnd,
  onHandleKey,
}: {
  client: Client;
  index: number;
  canManage: boolean;
  selected: boolean;
  t: Dictionary["admin"]["clients"];
  onOpen: (client: Client) => void;
  onToggleVisible: (client: Client, visible: boolean) => void;
  onDragEnd: () => void;
  onHandleKey: (e: KeyboardEvent, index: number) => void;
}) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={client.id}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDragEnd}
      className={cn(
        GRID,
        "relative rounded-md border-t border-ink-700 px-3 py-3 first:border-t-0 transition-colors",
        selected ? "bg-indigo-500/12" : "hover:bg-ink-800/60",
      )}
    >
      {canManage ? (
        <button
          type="button"
          data-handle={client.id}
          aria-label={interpolate(t.dragHandle, { name: client.name })}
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
        onClick={() => onOpen(client)}
        aria-label={interpolate(t.edit, { name: client.name })}
        className={cn(
          "flex min-w-0 items-center gap-4 rounded-sm text-left after:absolute after:inset-0 after:content-['']",
          !client.visible && "opacity-55",
        )}
      >
        <span className="grid h-11 w-20 shrink-0 place-items-center rounded-sm bg-ink-800 p-2">
          <ClientLogo name={client.name} logoUrl={client.logoUrl} className="h-full w-full" imageClassName="p-0.5" />
        </span>
        <span className="truncate text-label-m text-paper-50">{client.name}</span>
      </button>

      <span className="hidden truncate text-body-s text-ink-300 md:block">{client.link?.replace(/^https?:\/\//, "") ?? "—"}</span>
      <span className="relative z-10 flex justify-end md:justify-start">
        <Toggle
          aria-label={interpolate(t.visibleLabel, { name: client.name })}
          checked={client.visible}
          disabled={!canManage}
          onChange={(e) => onToggleVisible(client, e.target.checked)}
        />
      </span>
    </Reorder.Item>
  );
}
