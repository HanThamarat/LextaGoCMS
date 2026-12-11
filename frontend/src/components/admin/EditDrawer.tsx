"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { CloseIcon } from "@/components/ui/Icon";
import { DURATION, EASE_OUT_EXPO } from "@/lib/motion";

/**
 * Right-hand edit panel (Figma "Edit project", 420 wide). Modal: Esc / backdrop closes,
 * focus moves in on open and back to the trigger on close. Body scrolls (no bottom padding — content
 * adds its own, or a `sticky bottom-0` action bar); `footer` stays below the scroll area.
 */
export function EditDrawer({
  open,
  onClose,
  title,
  closeLabel,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(() => onClose());

  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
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
        <div className="fixed inset-0 z-50">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-ink-950/60 backdrop-blur-[2px]"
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
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: DURATION.base, ease: EASE_OUT_EXPO }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col border-l border-ink-700 bg-ink-950 outline-none"
          >
            <header className="flex items-center justify-between gap-4 px-7 pt-7 pb-5">
              <h2 className="text-h4 text-paper-50">{title}</h2>
              <IconButton label={closeLabel} onClick={onClose}>
                <CloseIcon size={18} />
              </IconButton>
            </header>
            <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-7">
              {children}
            </div>
            {footer && <footer className="border-t border-ink-700 px-7 py-5">{footer}</footer>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
