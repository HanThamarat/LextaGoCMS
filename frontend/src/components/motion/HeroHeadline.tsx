"use client";

import { motion, type Variants } from "motion/react";
import { Accent } from "@/components/ui/Accent";
import { DURATION, EASE_OUT_EXPO, STAGGER } from "@/lib/motion";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: STAGGER, delayChildren: 0.15 } },
};
const word: Variants = {
  hidden: { y: "110%" },
  show: { y: "0%", transition: { duration: DURATION.reveal, ease: EASE_OUT_EXPO } },
};

/**
 * Hero headline — split by line + word, masked rise (y 110%→0, 1100ms, 70ms stagger).
 * The serif accent fades + skews in last, then its lime underline draws.
 */
export function HeroHeadline({
  line1,
  before,
  accent,
  after,
}: {
  line1: string;
  before: string;
  accent: string;
  after: string;
}) {
  const words1 = line1.split(" ");
  const line2Start = words1.length;

  return (
    <motion.h1 className="mt-7 text-display-xl text-paper-50" variants={container} initial="hidden" animate="show">
      <span className="sr-only">{`${line1} ${before} ${accent} ${after}`}</span>
      <span aria-hidden className="block">
        {words1.map((w, i) => (
          <Word key={i} spaced={i > 0}>
            {w}
          </Word>
        ))}
      </span>
      <span aria-hidden className="block">
        <Word>{before}</Word>{" "}
        <motion.span
          className="relative inline-block"
          initial={{ opacity: 0, skewX: -12, y: "20%" }}
          animate={{ opacity: 1, skewX: 0, y: "0%" }}
          transition={{ duration: DURATION.reveal, ease: EASE_OUT_EXPO, delay: 0.15 + (line2Start + 1) * STAGGER }}
        >
          <Accent tone="lime" className="text-[1.07em]">
            {accent}
          </Accent>
          <svg
            viewBox="0 0 300 12"
            preserveAspectRatio="none"
            className="absolute -bottom-1 left-0 h-3 w-full text-lime-400"
            fill="none"
          >
            <motion.path
              d="M2 8 C80 2 200 2 298 6"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 1.3 }}
            />
          </svg>
        </motion.span>{" "}
        <Word>{after}</Word>
      </span>
    </motion.h1>
  );
}

function Word({ children, spaced = false }: { children: string; spaced?: boolean }) {
  return (
    <>
      {spaced && " "}
      <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
        <motion.span className="inline-block" variants={word}>
          {children}
        </motion.span>
      </span>
    </>
  );
}
