"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { EASE_BACK_OUT, EASE_OUT_EXPO } from "@/lib/motion";
import { FASTWORK_URL } from "@/lib/site";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { ChatIcon, CloseIcon } from "./Icon";

const STORAGE_KEY = "lextago:fastwork-popup-dismissed";
const HIDE_FOR_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Figma: Popup/Fastwork (6:1711) — Theme: Light | Dark.
 * Sticky bottom-center; appears 4s after load or at 40% scroll; ✕ hides it for 7 days.
 */
export function FastworkPopup({ t, theme = "light" }: { t: Dictionary["popup"]; theme?: "light" | "dark" }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dismissedAt = Number(localStorage.getItem(STORAGE_KEY) ?? 0);
    if (Date.now() - dismissedAt < HIDE_FOR_MS) return;

    const show = () => setOpen(true);
    const timer = window.setTimeout(show, 4000);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= 0.4) show();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
    setOpen(false);
  };

  const dark = theme === "dark";

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          aria-label={t.aria}
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[720px] px-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-6 sm:px-0 sm:pb-0"
        >
          <div
            className={cn(
              "relative flex w-full items-center gap-3 rounded-[36px] py-3 pr-3 pl-[88px] sm:rounded-full shadow-[0_24px_60px_rgb(0_0_0/0.35)] sm:gap-6 sm:py-5 sm:pr-5 sm:pl-[132px]",
              dark ? "border border-ink-700 bg-ink-900" : "bg-white",
            )}
          >
            {/* photo */}
            <motion.div
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.7, ease: EASE_BACK_OUT, delay: 0.15 }}
              className="absolute top-[calc(50%-36px)] left-2 size-[72px] sm:top-[calc(50%-58px)] sm:-left-2 sm:size-[116px]"
            >
              <Image
                src="/images/han.png"
                alt={t.photoAlt}
                fill
                sizes="116px"
                className={cn("rounded-full object-cover", dark ? "ring-4 ring-ink-900" : "ring-4 ring-white")}
              />
              <span className="absolute right-1 bottom-1 size-3.5 rounded-full bg-mint-500 ring-3 ring-white sm:right-2 sm:bottom-2 sm:size-4">
                <span className="absolute inset-0 animate-pulse-dot rounded-full bg-mint-500" />
              </span>
            </motion.div>

            <div className="min-w-0 flex-1">
              <p
                className={cn(
                  "font-display text-base font-semibold sm:text-[22px] sm:leading-7",
                  dark ? "text-paper-50" : "text-on-lime",
                )}
              >
                {t.available} <span className={dark ? "text-lime-ink" : "text-indigo-600"}>Fastwork</span>
                <span aria-hidden className="ml-1.5 inline-block size-2 -translate-y-0.5 rounded-full bg-mint-500" />
              </p>
              <p className={cn("hidden text-body-m sm:block", dark ? "text-ink-300" : "text-[#454b5e]")}>{t.subtitle}</p>
            </div>

            <a
              href={FASTWORK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-label-m transition-colors sm:h-14 sm:gap-2 sm:px-6",
                dark ? "bg-lime-400 text-on-lime hover:bg-lime-300" : "bg-on-lime text-white hover:bg-[#12151f]",
              )}
            >
              <ChatIcon size={18} />
              {t.chat}
            </a>

            <button
              type="button"
              onClick={dismiss}
              aria-label={t.close}
              className="absolute -top-3 right-2 grid size-9 place-items-center rounded-full border border-[#e7e8ee] bg-white text-on-lime shadow-md transition-transform hover:scale-110 sm:-top-4 sm:-right-3"
            >
              <CloseIcon size={16} />
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
