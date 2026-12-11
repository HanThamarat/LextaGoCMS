"use client";

import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/lib/motion";

/** Splits into graphemes (safe for Thai combining marks). */
function graphemes(text: string) {
  return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), (s) => s.segment);
}

/** Letters wave once when the text enters view (Motion Spec: Final CTA "together"). `delay` in ms. */
export function WaveText({ text, delay = 300 }: { text: string; delay?: number }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {graphemes(text).map((g, i) => (
          <motion.span
            key={i}
            className="inline-block whitespace-pre"
            initial={{ y: "0em" }}
            whileInView={{ y: ["0em", "-0.18em", "0em"] }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: EASE_OUT_EXPO, delay: delay / 1000 + i * 0.05 }}
          >
            {g}
          </motion.span>
        ))}
      </span>
    </>
  );
}
