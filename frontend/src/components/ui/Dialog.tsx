"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { DURATION, EASE_OUT_EXPO } from "@/lib/motion";
import { CloseIcon } from "./Icon";
import { IconButton } from "./IconButton";

/**
 * Centered modal (Figma "Invite a team member", 520 wide). Esc / backdrop closes, focus moves in on
 * open and back to the trigger on close. Same behaviour as admin/EditDrawer, different shape.
 */
export function Dialog({
  open,
  onClose,
  title,
  subtitle,
  icon,
  closeLabel,
  size = "md",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  /** Chip in the header, left of the title. */
  icon?: ReactNode;
  closeLabel: string;
  /** md = 520 (forms), xl = 920 (Jira-style task modal). */
  size?: "md" | "xl";
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(() => onClose());

  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    // Focus the field marked data-autofocus (e.g. the email input), else the dialog itself
    (panelRef.current?.querySelector<HTMLElement>("[data-autofocus]") ?? panelRef.current)?.focus();
    // a handled Esc (an open dropdown inside closes first) must not also close the panel
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !e.defaultPrevented && close();
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      trigger?.focus?.();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-ink-950/70 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal
            aria-label={title}
            tabIndex={-1}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: DURATION.base, ease: EASE_OUT_EXPO }}
            className={cn("relative flex max-h-full w-full flex-col rounded-xl border border-ink-600 bg-ink-950 outline-none", size === "xl" ? "max-w-[920px] compact:max-w-[820px]" : "max-w-[520px] compact:max-w-[440px]")}
          >
            <header className="flex items-start gap-4 px-7 pt-7 pb-5 compact:gap-3 compact:px-5 compact:pt-4 compact:pb-3">
              {icon && (
                <span aria-hidden className="grid size-11 compact:size-8 shrink-0 place-items-center rounded-md bg-indigo-500/16 text-indigo-300">
                  {icon}
                </span>
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <h2 className="text-h4 text-paper-50">{title}</h2>
                {subtitle && <p className="text-body-s text-ink-300">{subtitle}</p>}
              </div>
              <IconButton label={closeLabel} onClick={onClose} className="-mt-1 -mr-2">
                <CloseIcon size={18} />
              </IconButton>
            </header>
            <div data-lenis-prevent className="flex flex-col gap-6 compact:gap-4 overflow-y-auto overscroll-contain px-7 pb-7 compact:px-5 compact:pb-5">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
