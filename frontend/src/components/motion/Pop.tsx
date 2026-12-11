"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { EASE_BACK_OUT } from "@/lib/motion";

/** Scales in 0→1 with a back-out overshoot when it enters view (checklist ticks). `delay` in ms. */
export function Pop({ children, delay = 0, className }: { children?: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.span
      aria-hidden
      className={className}
      initial={{ scale: 0 }}
      whileInView={{ scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.5, ease: EASE_BACK_OUT, delay: delay / 1000 }}
    >
      {children}
    </motion.span>
  );
}
