"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT_EXPO } from "@/lib/motion";

/** One-shot burst of brand slashes (Motion Spec: "Brief sent!" confetti of 12 slashes). Mount to fire. */
export function SlashConfetti({ count = 12 }: { count?: number }) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
        const distance = 70 + (i % 3) * 24;
        return (
          <motion.span
            key={i}
            className={cn(
              "absolute font-display text-2xl font-semibold",
              i % 2 ? "text-lime-400" : "text-indigo-300",
            )}
            initial={{ x: 0, y: 0, rotate: 0, scale: 0.5, opacity: 1 }}
            animate={{
              x: Math.cos(angle) * distance,
              y: Math.sin(angle) * distance,
              rotate: (i % 2 ? 1 : -1) * 140,
              scale: 1,
              opacity: 0,
            }}
            transition={{ duration: 1, ease: EASE_OUT_EXPO, opacity: { duration: 1, ease: "easeIn" } }}
          >
            /
          </motion.span>
        );
      })}
    </span>
  );
}
