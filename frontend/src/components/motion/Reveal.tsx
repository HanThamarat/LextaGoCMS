"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { DURATION, EASE_OUT_EXPO } from "@/lib/motion";

const tags = { div: motion.div, li: motion.li, figure: motion.figure, section: motion.section };

/**
 * Fade-up on enter (Motion Spec: y 40→0, 800ms ease-out-expo).
 * `delay` (ms) lets siblings stagger 60–80ms. `scale` / `radius` (px, from→to) are for
 * panels that grow into place (Quote CTA: scale .94→1, radius 80→40).
 */
export function Reveal({
  children,
  delay = 0,
  y = 40,
  scale,
  radius,
  as = "div",
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  scale?: number;
  radius?: [number, number];
  as?: keyof typeof tags;
  className?: string;
}) {
  const Tag = tags[as];
  return (
    <Tag
      className={className}
      initial={{
        opacity: 0,
        y,
        ...(scale !== undefined && { scale }),
        ...(radius && { borderRadius: radius[0] }),
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        ...(scale !== undefined && { scale: 1 }),
        ...(radius && { borderRadius: radius[1] }),
      }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: DURATION.slow, ease: EASE_OUT_EXPO, delay: delay / 1000 }}
    >
      {children}
    </Tag>
  );
}
