"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/ui/Logo";
import { EASE_IN_OUT } from "@/lib/motion";

const EVENT = "lextago:navigate";

/**
 * Set while the panel covers the screen. Each locale has its own root layout, so the
 * route change mounts a *new* PageTransition (Next keeps the old tree hidden) — this
 * module flag tells it to start covered and wipe away.
 */
let pendingReveal = false;

/** Navigate to `href` behind the indigo wipe. Falls back to a plain navigation if PageTransition isn't mounted. */
export function navigateWithWipe(href: string) {
  const handled = !window.dispatchEvent(new CustomEvent(EVENT, { detail: href, cancelable: true }));
  if (!handled) window.location.assign(href);
}

type Phase = "idle" | "cover" | "covered" | "reveal";

/**
 * Page transition (Motion Spec): an indigo panel wipes up over the page (600ms) with the
 * logo mark centred, the route changes underneath, then the panel wipes off the top.
 * Mount once in the root layout; trigger with `navigateWithWipe(href)`.
 * Works whether the navigation remounts the layout (locale switch) or not.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>(() => (pendingReveal ? "reveal" : "idle"));
  const target = useRef<string | null>(null);

  useEffect(() => {
    const onNavigate = (e: Event) => {
      const href = (e as CustomEvent<string>).detail;
      e.preventDefault();
      if (reduce) {
        router.push(href, { scroll: false });
        return;
      }
      target.current = href;
      setPhase("cover");
    };
    window.addEventListener(EVENT, onNavigate);
    return () => window.removeEventListener(EVENT, onNavigate);
  }, [reduce, router]);

  // Mount, or Next re-showing a hidden cached layout: finish a pending wipe, drop stale state.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with module flag on (re)show
    setPhase((p) => (pendingReveal ? "reveal" : p === "reveal" ? p : "idle"));
  }, []);

  // Same layout instance: the new route has rendered under the panel → wipe it away.
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    if (phase === "covered") setPhase("reveal");
  }

  return (
    <AnimatePresence>
      {phase !== "idle" && (
        <motion.div
          aria-hidden
          className="fixed inset-0 z-[100] grid place-items-center bg-indigo-500"
          initial={{ y: phase === "reveal" ? "0%" : "100%" }}
          animate={{ y: phase === "reveal" ? "-100%" : "0%" }}
          transition={{ duration: 0.6, ease: EASE_IN_OUT }}
          onAnimationComplete={() => {
            if (phase === "cover" && target.current) {
              setPhase("covered");
              pendingReveal = true;
              router.push(target.current, { scroll: false });
            } else if (phase === "reveal") {
              pendingReveal = false;
              setPhase("idle");
            }
          }}
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: phase === "reveal" ? 0 : 1, scale: 1 }}
            transition={{ duration: 0.4, delay: phase === "reveal" ? 0 : 0.25 }}
          >
            <LogoMark size={72} />
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
