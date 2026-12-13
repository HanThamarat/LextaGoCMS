"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { formatDay } from "@/lib/date";
import { DURATION, EASE_OUT_EXPO } from "@/lib/motion";
import { addDays, addMonths, monthGrid, today, weekDays } from "@/lib/workDates";
import { ArrowLeftIcon, ArrowRightIcon, CalendarIcon, CloseIcon } from "./Icon";

const noopSubscribe = () => () => {};
const useIsClient = () => useSyncExternalStore(noopSubscribe, () => true, () => false);

const POPOVER_W = 308;
const POPOVER_H = 372;
const GAP = 6;

export interface DatePickerLabels {
  placeholder: string;
  today: string;
  clear: string;
  prevMonth: string;
  nextMonth: string;
}

interface Pos {
  left: number;
  top?: number;
  bottom?: number;
}

/**
 * Field date picker in the look of `Input` / `Select` — replaces the browser's `<input type="date">`.
 * Value is a calendar day ("2026-12-31") or "" for none. The popover is portalled (so drawers / dialogs don't clip it)
 * and flips above the field near the bottom of the viewport. Keyboard: Enter / Space / ↓ opens; inside, ← → move a
 * day, ↑ ↓ a week, PageUp / PageDown a month, Enter picks, Esc closes (without closing the drawer around it).
 * Controlled — with react-hook-form use `Controller`. Days before `min` can't be picked.
 */
export function DatePicker({
  label,
  value,
  onValueChange,
  locale,
  labels,
  min,
  error,
  hint,
  id,
  disabled,
  onBlur,
  className,
}: {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  locale: Locale;
  labels: DatePickerLabels;
  /** Earliest pickable day. */
  min?: string;
  error?: string;
  hint?: string;
  id?: string;
  disabled?: boolean;
  onBlur?: () => void;
  className?: string;
}) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const popoverId = `${fieldId}-popover`;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

  const isClient = useIsClient();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);
  /** First day of the month on show, and the day that owns the keyboard (roving tabindex). */
  const [month, setMonth] = useState("");
  const [focusDay, setFocusDay] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  const measure = () => {
    const r = triggerRef.current?.getBoundingClientRect();
    if (!r) return;
    const flip = window.innerHeight - r.bottom < POPOVER_H + GAP * 2 && r.top > window.innerHeight - r.bottom;
    setPos({
      left: Math.max(8, Math.min(r.left, window.innerWidth - POPOVER_W - 8)),
      ...(flip ? { bottom: window.innerHeight - r.top + GAP } : { top: r.bottom + GAP }),
    });
  };

  const openPicker = () => {
    if (disabled) return;
    const start = value || today();
    setFocusDay(start);
    setMonth(`${start.slice(0, 7)}-01`);
    measure();
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };
  const pick = (day: string) => {
    if (min && day < min) return;
    onValueChange(day);
    close();
  };

  // Outside press closes; the popover follows the field on scroll / resize
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!triggerRef.current?.contains(target) && !popoverRef.current?.contains(target)) close(false);
    };
    const reposition = () => measure();
    document.addEventListener("mousedown", onPointer);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
    // measure / close only read refs + stable props while open
  }, [open]);

  // Move real focus to the active day whenever it changes (and on open)
  useEffect(() => {
    if (open && pos) popoverRef.current?.querySelector<HTMLElement>(`[data-day="${focusDay}"]`)?.focus();
  }, [open, pos, focusDay, month]);

  // Field blur is reported when the picker finishes (not while focus sits inside the popover)
  useEffect(() => {
    if (wasOpen.current && !open) onBlur?.();
    wasOpen.current = open;
  }, [open, onBlur]);

  const moveFocus = (day: string) => {
    setFocusDay(day);
    if (day.slice(0, 7) !== month.slice(0, 7)) setMonth(`${day.slice(0, 7)}-01`);
  };
  const shiftMonth = (dir: -1 | 1) => {
    const next = addMonths(month, dir);
    setMonth(next);
    // keep the same day-of-month where possible
    const dom = Math.min(Number(focusDay.slice(8)), Number(addDays(addMonths(next, 1), -1).slice(8)));
    setFocusDay(`${next.slice(0, 8)}${String(dom).padStart(2, "0")}`);
  };

  const onPopoverKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation(); // don't also close the dialog / drawer around it
      return close();
    }
    const delta: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in delta && (e.target as HTMLElement).dataset.day) {
      e.preventDefault();
      moveFocus(addDays(focusDay, delta[e.key]!));
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      shiftMonth(e.key === "PageUp" ? -1 : 1);
    }
  };

  const grid = month ? monthGrid(month) : [];
  const current = isClient ? today() : "";
  const display = value ? formatDay(value, locale, { year: "numeric", month: "short", day: "numeric" }) : "";

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label id={`${fieldId}-label`} htmlFor={fieldId} className="text-label-s text-ink-300">
        {label}
      </label>
      <div className="relative">
        <button
          ref={triggerRef}
          id={fieldId}
          type="button"
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? popoverId : undefined}
          aria-describedby={describedBy}
          onClick={() => (open ? close() : openPicker())}
          onKeyDown={(e) => {
            if (!open && e.key === "ArrowDown") {
              e.preventDefault();
              openPicker();
            }
          }}
          className={cn(
            "flex h-14 compact:h-9 w-full cursor-pointer items-center justify-between gap-3 rounded-md border border-ink-700 bg-ink-900 pr-4 pl-4 compact:pr-3 compact:pl-3 text-left text-body-m",
            "transition-[border-color,box-shadow] duration-200 disabled:cursor-not-allowed disabled:opacity-60",
            "focus-visible:border-indigo-500 focus-visible:shadow-[0_0_0_4px_rgb(91_75_255/0.35)] focus-visible:outline-0",
            open && "border-indigo-500",
            error && "border-coral-500",
          )}
        >
          <span className={cn("truncate", value ? "text-paper-50" : "text-ink-400")}>{display || labels.placeholder}</span>
          <CalendarIcon size={18} aria-hidden className="shrink-0 text-ink-300" />
        </button>
        {value && !disabled && (
          <button
            type="button"
            aria-label={labels.clear}
            title={labels.clear}
            onClick={() => onValueChange("")}
            className="absolute top-1/2 right-11 compact:right-9 grid size-7 compact:size-6 -translate-y-1/2 place-items-center rounded-full text-ink-400 transition-colors hover:bg-ink-800 hover:text-paper-50"
          >
            <CloseIcon size={14} />
          </button>
        )}
      </div>

      {isClient &&
        createPortal(
          <AnimatePresence>
            {open && pos && (
              <motion.div
                ref={popoverRef}
                id={popoverId}
                role="dialog"
                aria-label={label}
                data-lenis-prevent
                onKeyDown={onPopoverKey}
                initial={{ opacity: 0, y: pos.bottom !== undefined ? 6 : -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: pos.bottom !== undefined ? 6 : -6 }}
                transition={{ duration: DURATION.fast, ease: EASE_OUT_EXPO }}
                style={{ left: pos.left, top: pos.top, bottom: pos.bottom, width: POPOVER_W }}
                className="fixed z-[70] flex flex-col gap-3 rounded-lg border border-ink-600 bg-ink-900 p-4 shadow-[0_24px_64px_rgb(0_0_0/0.55)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-label={labels.prevMonth}
                    onClick={() => shiftMonth(-1)}
                    className="grid size-9 place-items-center rounded-full text-ink-300 transition-colors hover:bg-ink-800 hover:text-paper-50"
                  >
                    <ArrowLeftIcon size={16} />
                  </button>
                  <p aria-live="polite" className="text-label-m text-paper-50 capitalize">
                    {formatDay(month, locale, { month: "long", year: "numeric" })}
                  </p>
                  <button
                    type="button"
                    aria-label={labels.nextMonth}
                    onClick={() => shiftMonth(1)}
                    className="grid size-9 place-items-center rounded-full text-ink-300 transition-colors hover:bg-ink-800 hover:text-paper-50"
                  >
                    <ArrowRightIcon size={16} />
                  </button>
                </div>

                <div role="grid" aria-label={formatDay(month, locale, { month: "long", year: "numeric" })} className="flex flex-col gap-1">
                  <div role="row" className="grid grid-cols-7">
                    {weekDays(month).map((d) => (
                      <span key={d} role="columnheader" className="grid h-8 place-items-center text-mono-tag text-ink-400 uppercase">
                        {formatDay(d, locale, { weekday: "narrow" })}
                      </span>
                    ))}
                  </div>
                  {grid.map((week) => (
                    <div key={week[0]} role="row" className="grid grid-cols-7">
                      {week.map((day) => {
                        const outside = day.slice(0, 7) !== month.slice(0, 7);
                        const selected = day === value;
                        const blocked = !!min && day < min;
                        return (
                          <button
                            key={day}
                            type="button"
                            role="gridcell"
                            data-day={day}
                            tabIndex={day === focusDay ? 0 : -1}
                            disabled={blocked}
                            aria-selected={selected}
                            aria-current={day === current ? "date" : undefined}
                            aria-label={formatDay(day, locale, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                            onClick={() => pick(day)}
                            className={cn(
                              "mx-auto grid size-9 place-items-center rounded-full text-label-s tabular-nums transition-colors outline-none",
                              "focus-visible:outline-2 focus-visible:outline-indigo-400",
                              selected
                                ? "bg-lime-400 text-on-lime"
                                : day === current
                                  ? "border border-lime-400/70 text-lime-ink hover:bg-ink-800"
                                  : outside
                                    ? "text-ink-500 hover:bg-ink-800"
                                    : "text-paper-50 hover:bg-ink-800",
                              blocked && "pointer-events-none opacity-30",
                            )}
                          >
                            {Number(day.slice(8))}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-ink-700 pt-3">
                  <button
                    type="button"
                    disabled={!!min && current < min}
                    onClick={() => pick(current)}
                    className="rounded-full px-3 py-1.5 text-label-s text-indigo-ink transition-colors hover:bg-ink-800 hover:text-indigo-100 disabled:pointer-events-none disabled:opacity-40"
                  >
                    {labels.today}
                  </button>
                  {value && (
                    <button
                      type="button"
                      onClick={() => {
                        onValueChange("");
                        close();
                      }}
                      className="rounded-full px-3 py-1.5 text-label-s text-ink-300 transition-colors hover:bg-ink-800 hover:text-paper-50"
                    >
                      {labels.clear}
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}

      {error ? (
        <p id={`${fieldId}-error`} className="text-label-s text-coral-500">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fieldId}-hint`} className="text-label-s text-ink-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
