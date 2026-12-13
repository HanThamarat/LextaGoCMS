"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { SlashState } from "./slashCommand";
import type { EditorLabels } from "./types";

type KeyHandler = (event: KeyboardEvent) => boolean;

/** Figma slash menu: "BASIC BLOCKS" list — icon tile, title, hint; the highlighted row is indigo. Keys: ↑ ↓ Enter (Esc is TipTap's). */
export function SlashMenu({
  state,
  labels,
  registerKeys,
}: {
  state: SlashState | null;
  labels: EditorLabels["slash"];
  /** Hands the menu's key handler to the editor while the menu is open. */
  registerKeys: (handler: KeyHandler) => void;
}) {
  if (!state) return null;
  // key: a new filter result starts at the first row again
  return <SlashList key={state.items.map((i) => i.id).join()} state={state} labels={labels} registerKeys={registerKeys} />;
}

function SlashList({ state, labels, registerKeys }: { state: SlashState; labels: EditorLabels["slash"]; registerKeys: (handler: KeyHandler) => void }) {
  const { items, command } = state;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const handler: KeyHandler = (event) => {
      if (items.length === 0) return false;
      if (event.key === "ArrowDown") setIndex((i) => (i + 1) % items.length);
      else if (event.key === "ArrowUp") setIndex((i) => (i - 1 + items.length) % items.length);
      else if (event.key === "Enter" || event.key === "Tab") command(items[index]!);
      else return false;
      return true;
    };
    registerKeys(handler);
    return () => registerKeys(() => false);
  }, [items, command, index, registerKeys]);

  return (
    <div
      role="listbox"
      aria-label={labels.label}
      style={{ top: state.top, left: state.left }}
      // mousedown must not move the caret out of the editor
      onMouseDown={(e) => e.preventDefault()}
      className="absolute z-30 w-72 max-w-full rounded-md border border-ink-700 bg-ink-900 p-1.5 shadow-2xl"
    >
      <p className="px-2.5 pt-1.5 pb-1 text-mono-tag text-ink-400 uppercase">{labels.group}</p>
      {items.length === 0 ? (
        <p className="px-2.5 py-3 text-body-s text-ink-400">{labels.empty}</p>
      ) : (
        <ul className="flex max-h-80 flex-col gap-0.5 overflow-y-auto" data-lenis-prevent>
          {items.map((item, i) => (
            <li key={item.id} role="option" aria-selected={i === index}>
              <button
                type="button"
                tabIndex={-1}
                onClick={() => command(item)}
                onMouseMove={() => setIndex(i)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-sm px-2 py-1.5 text-left transition-colors",
                  i === index ? "bg-indigo-500 text-white" : "text-paper-50",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-sm border text-label-s",
                    i === index ? "border-white/20 bg-lime-400 text-on-lime" : "border-ink-700 bg-ink-950 text-ink-200",
                  )}
                >
                  {item.Icon ? <item.Icon size={16} /> : item.glyph}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-label-s">{item.title}</span>
                  <span className={cn("truncate text-body-s", i === index ? "text-white/70" : "text-ink-400")}>{item.hint}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
