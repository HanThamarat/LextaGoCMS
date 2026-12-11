"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { heroShowcase } from "@/data/home";
import { cn } from "@/lib/cn";
import { DURATION, EASE_OUT_EXPO } from "@/lib/motion";

const gradient: Record<(typeof heroShowcase)[number], string> = {
  indigo: "from-indigo-500",
  lime: "from-lime-400",
  ink: "from-ink-700",
  coral: "from-coral-500",
  mint: "from-mint-500",
};

/** Hero showcase strip — scroll-scrubbed X −20% as the hero scrolls out; cards scale 0.92→1 on enter. */
export function ShowcaseStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-20%"]);

  return (
    <div ref={ref} aria-hidden className="relative mt-24 overflow-hidden sm:mt-40">
      <motion.div style={{ x }} className="flex w-max gap-6 sm:-ml-[120px]">
        {heroShowcase.map((tone, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: DURATION.slow, ease: EASE_OUT_EXPO, delay: i * 0.06 }}
            className={cn(
              "relative h-[150px] w-[225px] shrink-0 rounded-xl border border-ink-600 bg-gradient-to-br to-ink-800 to-70% sm:h-[200px] sm:w-[300px]",
              gradient[tone],
            )}
          >
            <span className="absolute bottom-10 left-6 h-2.5 w-3/5 rounded-full bg-white/70" />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
