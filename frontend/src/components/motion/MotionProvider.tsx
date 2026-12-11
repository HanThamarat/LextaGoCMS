"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { DURATION, EASE_OUT_EXPO } from "@/lib/motion";

/**
 * Global Motion defaults. `reducedMotion="user"` turns transform/layout animations
 * off when the OS asks for reduced motion — opacity fades still run (Motion Spec).
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: DURATION.slow, ease: EASE_OUT_EXPO }}>
      {children}
    </MotionConfig>
  );
}
