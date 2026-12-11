"use client";

import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * Reacts to scroll speed: skews its content (≤ `maxSkew` deg) and speeds up any CSS
 * animation inside it (e.g. Marquee) while the page is scrolling fast.
 */
export function ScrollVelocity({
  children,
  maxSkew = 6,
  className,
}: {
  children: ReactNode;
  maxSkew?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const skewX = useTransform(velocity, [-2500, 2500], [maxSkew, -maxSkew], { clamp: true });

  useMotionValueEvent(velocity, "change", (v) => {
    if (reduce) return;
    const rate = 1 + Math.min(Math.abs(v) / 500, 4);
    for (const animation of ref.current?.getAnimations({ subtree: true }) ?? []) {
      animation.playbackRate = rate;
    }
  });

  return (
    <motion.div ref={ref} style={reduce ? undefined : { skewX }} className={className}>
      {children}
    </motion.div>
  );
}
