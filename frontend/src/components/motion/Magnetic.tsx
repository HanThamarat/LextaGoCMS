"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef, type PointerEvent, type ReactNode } from "react";

/** Pulls its child toward the cursor (Motion Spec: 0.3× within 80px). */
export function Magnetic({
  children,
  strength = 0.3,
  radius = 80,
  className,
}: {
  children: ReactNode;
  strength?: number;
  radius?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.6 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.6 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const inside = Math.hypot(dx, dy) < Math.max(rect.width, rect.height) / 2 + radius;
    x.set(inside ? dx * strength : 0);
    y.set(inside ? dy * strength : 0);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    // Padding = magnetic field; negative margin keeps layout unchanged.
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className={className}
      style={{ padding: radius, margin: -radius }}
    >
      <motion.div style={{ x, y }} className="inline-flex">
        {children}
      </motion.div>
    </div>
  );
}
