"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { navigateWithWipe } from "@/components/motion/PageTransition";
import { LOCALE_COOKIE, localeMeta, locales, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { DURATION, EASE_OUT_EXPO } from "@/lib/motion";
import { Flag } from "./Flag";
import { CheckIcon } from "./Icon";

/** Remember the choice so the proxy redirects "/" to it next time. */
function saveLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

/** Rounded-full language dropdown with flags. Keeps the current path, swaps the locale segment. */
export function LanguageSwitcher({
  locale,
  label,
  className,
}: {
  locale: Locale;
  /** Accessible name, e.g. "Language". */
  label: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const menuId = useId();

  // Close on outside click / Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    itemRefs.current[locales.indexOf(locale)]?.focus();
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, locale]);

  const hrefFor = (target: Locale) => {
    const rest = pathname.split("/").slice(2).join("/");
    return `/${target}${rest ? `/${rest}` : ""}`;
  };

  const choose = (e: MouseEvent<HTMLAnchorElement>, target: Locale) => {
    saveLocale(target);
    setOpen(false);
    if (target === locale) return e.preventDefault();
    // Plain left click → play the page-transition wipe; modified clicks keep default behaviour.
    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      navigateWithWipe(hrefFor(target));
    }
  };

  const onMenuKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const items = itemRefs.current.filter(Boolean) as HTMLAnchorElement[];
    const i = items.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items[next]?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${label}: ${localeMeta[locale].label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex h-11 items-center gap-2 rounded-full border bg-ink-900 py-1.5 pr-3 pl-1.5 transition-colors",
          open ? "border-indigo-500" : "border-ink-600 hover:border-ink-500",
        )}
      >
        <Flag locale={locale} size={30} />
        <span className="font-mono text-xs font-medium tracking-[0.06em] text-paper-50">
          {localeMeta[locale].short}
        </span>
        <svg
          aria-hidden
          viewBox="0 0 12 12"
          className={cn("size-3 text-ink-300 transition-transform duration-200", open && "rotate-180")}
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={menuId}
            role="menu"
            aria-label={label}
            onKeyDown={onMenuKey}
            initial={{ opacity: 0, scale: 0.92, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: DURATION.fast, ease: EASE_OUT_EXPO }}
            className="absolute top-[calc(100%+10px)] right-0 z-50 flex w-52 origin-top-right flex-col gap-1 rounded-[28px] border border-ink-700 bg-ink-900 p-1.5 shadow-[0_24px_60px_rgb(0_0_0/0.5)]"
          >
            {locales.map((l, i) => {
              const active = l === locale;
              return (
                <li key={l} role="none">
                  <Link
                    ref={(el) => {
                      itemRefs.current[i] = el;
                    }}
                    role="menuitemradio"
                    aria-checked={active}
                    href={hrefFor(l)}
                    hrefLang={localeMeta[l].htmlLang}
                    lang={localeMeta[l].htmlLang}
                    scroll={false}
                    onClick={(e) => choose(e, l)}
                    className={cn(
                      "flex items-center gap-3 rounded-full py-1.5 pr-4 pl-1.5 text-label-m outline-none transition-colors",
                      active
                        ? "bg-indigo-500/16 text-paper-50"
                        : "text-ink-300 hover:bg-ink-800 hover:text-paper-50 focus-visible:bg-ink-800 focus-visible:text-paper-50",
                    )}
                  >
                    <Flag locale={l} size={30} />
                    <span className="flex-1">{localeMeta[l].label}</span>
                    {active && <CheckIcon size={15} strokeWidth={2.75} className="text-lime-ink" />}
                  </Link>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
