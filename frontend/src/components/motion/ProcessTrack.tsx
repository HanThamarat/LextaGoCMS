"use client";

import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { ProcessStepCard } from "@/components/cards/ProcessStepCard";
import { Container } from "@/components/ui/Container";
import { DURATION, EASE_OUT_EXPO } from "@/lib/motion";

type Step = { title: string; description: string; details: { label: string; value: string }[] };

/**
 * Process section body. On tall desktop screens (`pin:` variant) the section pins for
 * 200vh while a progress line fills 0→100% and each step activates in turn
 * (opacity .4→1, number turns lime). Smaller screens scroll normally with the same effect.
 */
export function ProcessTrack({ header, steps }: { header: ReactNode; steps: Step[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(-1);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(v <= 0 ? -1 : Math.min(steps.length - 1, Math.floor(v * steps.length)));
  });

  return (
    <div ref={ref} className="relative pin:h-[200vh]">
      <div className="pin:sticky pin:top-0 pin:flex pin:h-dvh pin:items-center">
        <Container className="flex w-full flex-col gap-14 py-24 pin:pt-28 pin:pb-12">
          {header}
          <div className="flex flex-col gap-8">
            <div aria-hidden className="h-0.5 w-full overflow-hidden rounded-full bg-ink-700">
              <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-lime-400" />
            </div>
            <ol className="grid gap-6 lg:grid-cols-3">
              {steps.map((step, i) => (
                <motion.li
                  key={step.title}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                  transition={{ duration: DURATION.slow, ease: EASE_OUT_EXPO, delay: i * 0.08 }}
                >
                  <ProcessStepCard number={String(i + 1).padStart(2, "0")} active={i <= active} {...step} />
                </motion.li>
              ))}
            </ol>
          </div>
        </Container>
      </div>
    </div>
  );
}
