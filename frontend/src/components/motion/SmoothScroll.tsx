"use client";

import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

/**
 * Lenis smooth scroll on the window (Motion Spec: lerp 0.1). Rendered beside the page,
 * not around it. `#anchor` links are smoothed too and respect `scroll-margin-top`.
 * Lenis turns itself off for prefers-reduced-motion.
 */
export function SmoothScroll() {
  return <ReactLenis root options={{ lerp: 0.1, anchors: true, autoRaf: true }} />;
}
