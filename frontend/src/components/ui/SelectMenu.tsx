"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { DURATION, EASE_OUT_EXPO } from "@/lib/motion";
import { CheckIcon } from "./Icon";

/** true in the browser, false while prerendering — the menu portals into `document.body`, which only exists client-side. */
const noopSubscribe = () => () => {};
const useIsClient = () => useSyncExternalStore(noopSubscribe, () => true, () => false);

export interface SelectOption<V extends string = string> {
  value: V;
  label: string;
  disabled?: boolean;
  /** Leading icon / chip in the menu row (the trigger draws its own from `children`). */
  icon?: ReactNode;
  /** Muted second line under the label. */
  hint?: string;
}

interface MenuPosition {
  /** One of left / right is set (menu aligned to the trigger's start / end). */
  left?: number;
  right?: number;
  /** One of top / bottom is set (menu opens below / flips above). */
  top?: number;
  bottom?: number;
  minWidth: number;
  maxHeight: number;
}

const MAX_MENU_HEIGHT = 288;
const GAP = 6;

/**
 * The one dropdown behind every select in the app (field `Select`, `InlineSelect`, `RoleSelect`, the code-block language).
 * Select-only combobox pattern (WAI-ARIA): the trigger keeps focus, the options live in a portalled listbox that
 * flips above the trigger near the bottom of the viewport. Keyboard: ↑ ↓ Home End move, Enter / Space choose,
 * Esc / Tab close, typing jumps to a matching option. Not a form control — wire it with `value` / `onValueChange`
 * (react-hook-form: `Controller`). The look comes from `triggerClassName` + the `children` render prop.
 */
export function SelectMenu<V extends string>({
  value,
  onValueChange,
  options,
  children,
  id,
  triggerClassName,
  className,
  menuClassName,
  menuAlign = "start",
  disabled,
  onBlur,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: {
  value: V;
  onValueChange: (value: V) => void;
  options: SelectOption<V>[];
  /** Trigger content — the current option (undefined if `value` matches none) and whether the menu is open. */
  children: (selected: SelectOption<V> | undefined, open: boolean) => ReactNode;
  id?: string;
  triggerClassName?: string;
  /** Wrapper around the trigger (position / width). */
  className?: string;
  menuClassName?: string;
  menuAlign?: "start" | "end";
  disabled?: boolean;
  onBlur?: () => void;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}) {
  const autoId = useId();
  const triggerId = id ?? autoId;
  const listId = `${triggerId}-list`;
  const optionId = (i: number) => `${triggerId}-opt-${i}`;

  const isClient = useIsClient();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [pos, setPos] = useState<MenuPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", timer: undefined as ReturnType<typeof setTimeout> | undefined });

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = options[selectedIndex];
  const firstEnabled = options.findIndex((o) => !o.disabled);

  const measure = () => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const below = window.innerHeight - r.bottom - GAP * 2;
    const above = r.top - GAP * 2;
    const flip = below < 200 && above > below;
    const maxHeight = Math.max(120, Math.min(MAX_MENU_HEIGHT, flip ? above : below));
    setPos({
      ...(menuAlign === "end" ? { right: window.innerWidth - r.right } : { left: r.left }),
      ...(flip ? { bottom: window.innerHeight - r.top + GAP } : { top: r.bottom + GAP }),
      minWidth: r.width,
      maxHeight,
    });
  };

  const openMenu = (index?: number) => {
    if (disabled) return;
    measure();
    setActive(index ?? (selectedIndex >= 0 ? selectedIndex : firstEnabled));
    setOpen(true);
  };
  const close = () => setOpen(false);
  const choose = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    onValueChange(option.value);
    close();
  };

  // While open: close on outside press, follow the trigger on scroll / resize
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!triggerRef.current?.contains(target) && !menuRef.current?.contains(target)) setOpen(false);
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
    // measure only reads refs + props that are stable while open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Keep the highlighted option visible when moving with the keyboard
  useEffect(() => {
    if (open && active >= 0) document.getElementById(optionId(active))?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active]);

  const step = (from: number, dir: 1 | -1) => {
    for (let i = from + dir; i >= 0 && i < options.length; i += dir) if (!options[i]!.disabled) return i;
    return from;
  };

  /** Type a few letters to jump to the option starting with them. */
  const typeahead = (char: string) => {
    const t = typed.current;
    clearTimeout(t.timer);
    t.text += char.toLowerCase();
    t.timer = setTimeout(() => (t.text = ""), 600);
    const from = Math.max(active, 0);
    const order = [...options.keys()].map((_, n) => (from + n + (t.text.length === 1 ? 1 : 0)) % options.length);
    const hit = order.find((i) => !options[i]!.disabled && options[i]!.label.toLowerCase().startsWith(t.text));
    if (hit === undefined) return;
    if (open) setActive(hit);
    else onValueChange(options[hit]!.value);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openMenu();
      } else if (e.key.length === 1) typeahead(e.key);
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => (a < 0 ? firstEnabled : step(a, 1)));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => (a < 0 ? firstEnabled : step(a, -1)));
        break;
      case "Home":
        e.preventDefault();
        setActive(firstEnabled);
        break;
      case "End":
        e.preventDefault();
        setActive(step(options.length, -1));
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
        e.preventDefault();
        e.stopPropagation(); // don't also close the dialog / drawer around it
        close();
        break;
      case "Tab":
        close();
        break;
      default:
        if (e.key.length === 1) typeahead(e.key);
    }
  };

  const flipped = pos?.bottom !== undefined;

  return (
    <div className={cn("relative", className)}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid || undefined}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onKeyDown}
        onBlur={() => {
          close();
          onBlur?.();
        }}
        className={cn(
          "cursor-pointer text-left outline-none disabled:cursor-not-allowed disabled:opacity-60",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400",
          triggerClassName,
        )}
      >
        {children(selected, open)}
      </button>

      {isClient && createPortal(
        <AnimatePresence>
          {open && pos && (
            <motion.ul
              ref={menuRef}
              id={listId}
              role="listbox"
              aria-labelledby={ariaLabelledBy}
              aria-label={ariaLabelledBy ? undefined : ariaLabel}
              data-lenis-prevent
              initial={{ opacity: 0, y: flipped ? 6 : -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: flipped ? 6 : -6 }}
              transition={{ duration: DURATION.fast, ease: EASE_OUT_EXPO }}
              // mousedown must not take focus off the trigger (the menu is keyboard-driven via aria-activedescendant)
              onMouseDown={(e) => e.preventDefault()}
              style={{ left: pos.left, right: pos.right, top: pos.top, bottom: pos.bottom, minWidth: pos.minWidth, maxHeight: pos.maxHeight }}
              className={cn(
                "fixed z-60 flex flex-col gap-0.5 overflow-y-auto rounded-md border border-ink-700 bg-ink-900 p-1.5 shadow-2xl",
                menuClassName,
              )}
            >
              {options.map((option, i) => {
                const isSelected = option.value === value;
                return (
                  <li
                    key={option.value}
                    id={optionId(i)}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    onMouseMove={() => !option.disabled && setActive(i)}
                    onClick={() => choose(i)}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-sm px-3 py-2 compact:py-1.5 text-label-s whitespace-nowrap transition-colors",
                      i === active ? "bg-indigo-500/20 text-paper-50" : "text-ink-200",
                      isSelected && "text-paper-50",
                      option.disabled && "cursor-not-allowed opacity-40",
                    )}
                  >
                    {option.icon && <span className="shrink-0">{option.icon}</span>}
                    <span className="flex min-w-0 flex-1 flex-col">
                      {option.label}
                      {option.hint && <span className="text-body-s font-normal text-ink-400">{option.hint}</span>}
                    </span>
                    {isSelected && <CheckIcon size={14} className="shrink-0 text-lime-ink" />}
                  </li>
                );
              })}
            </motion.ul>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}
