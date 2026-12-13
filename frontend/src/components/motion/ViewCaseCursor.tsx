"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Custom lime "View case ↗" cursor pill that follows the mouse over any descendant
 * marked `data-cursor="view-case"` (Motion Spec: Work, lerp ≈ 0.15). Mouse only —
 * touch users get the static pill inside ProjectCard.
 */
export function ViewCaseCursor({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  const spring = { stiffness: 350, damping: 32, mass: 0.5 };
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);
  const [visible, setVisible] = useState(false);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const over = !!(e.target as Element).closest("[data-cursor='view-case']");
    if (over && !visible) {
      // Jump to the pointer on enter instead of flying in from the last spot.
      x.jump(e.clientX);
      y.jump(e.clientY);
    } else {
      x.set(e.clientX);
      y.set(e.clientY);
    }
    setVisible(over);
  };

  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={() => setVisible(false)}
      className={cn("pointer-fine:[&_[data-cursor=view-case]]:cursor-none", className)}
    >
      {children}
      <motion.div aria-hidden style={{ x, y }} className="pointer-events-none fixed top-0 left-0 z-40">
        <motion.span
          initial={false}
          animate={{ scale: visible ? 1 : 0, opacity: visible ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="block -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-400 px-5 py-3 text-label-m whitespace-nowrap text-on-lime"
        >
          {label}
        </motion.span>
      </motion.div>
    </div>
  );
}
