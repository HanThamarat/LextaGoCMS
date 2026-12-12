"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { CloseIcon, MenuIcon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { DURATION, EASE_OUT_EXPO } from "@/lib/motion";
import { AdminSidebar } from "./AdminSidebar";

/**
 * Signed-in admin frame: fixed sidebar ≥1024px, slide-in drawer below that.
 * Always renders `children` (Next instant-navigation validation).
 */
export function AdminShell({
  locale,
  t,
  roles,
  children,
}: {
  locale: Locale;
  t: Dictionary["admin"]["nav"];
  roles: Dictionary["auth"]["roles"];
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="min-h-dvh bg-ink-950 lg:pl-[260px] compact:lg:pl-[224px]">
      <AdminSidebar
        locale={locale}
        t={t}
        roles={roles}
        className="fixed inset-y-0 left-0 z-30 hidden w-[260px] compact:w-[224px] border-r border-ink-700 lg:flex"
      />

      {/* Mobile bar */}
      <div className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-ink-700 bg-ink-950/85 px-4 backdrop-blur-xl lg:hidden">
        <Logo badge="ADMIN" />
        <IconButton label={t.openMenu} aria-expanded={open} onClick={() => setOpen(true)} variant="outline">
          <MenuIcon size={18} />
        </IconButton>
      </div>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              aria-hidden
              className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal
              aria-label={t.label}
              className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] border-r border-ink-700"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: DURATION.base, ease: EASE_OUT_EXPO }}
            >
              <AdminSidebar locale={locale} t={t} roles={roles} onNavigate={() => setOpen(false)} />
              <IconButton label={t.closeMenu} onClick={() => setOpen(false)} className="absolute top-5 right-3">
                <CloseIcon size={18} />
              </IconButton>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-h-dvh flex-col max-lg:min-h-[calc(100dvh-4rem)]">{children}</div>
    </div>
  );
}
