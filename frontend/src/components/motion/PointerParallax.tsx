"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, type ReactNode } from "react";

/** Window pointer position normalised to -1…1 (springs, shared per component). */
function usePointer() {
  const nx = useMotionValue(0);
  const ny = useMotionValue(0);
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      nx.set((e.clientX / window.innerWidth) * 2 - 1);
      ny.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [nx, ny]);
  const spring = { stiffness: 60, damping: 20, mass: 0.8 };
  return { x: useSpring(nx, spring), y: useSpring(ny, spring) };
}

/**
 * Moves (`shift`, px at screen edge) and/or tilts (`tilt`, deg) its children with the cursor.
 * Used for the hero glow (parallax) and the floating cards (tilt to cursor).
 */
export function PointerParallax({
  children,
  shift = 0,
  tilt = 0,
  className,
}: {
  children: ReactNode;
  shift?: number;
  tilt?: number;
  className?: string;
}) {
  const p = usePointer();
  const x = useTransform(p.x, (n) => n * shift);
  const y = useTransform(p.y, (n) => n * shift);
  const rotateY = useTransform(p.x, (n) => n * tilt);
  const rotateX = useTransform(p.y, (n) => n * -tilt);

  return (
    <motion.div className={className} style={{ x, y, rotateX, rotateY, transformPerspective: 800 }}>
      {children}
    </motion.div>
  );
}
