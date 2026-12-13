"use client";

import { useLayoutEffect } from "react";

/**
 * Switches the signed-in admin to the compact density (smaller type, tighter controls — see `compact:` in globals.css) for as
 * long as it is on the page. The marker span drives the CSS (`html:has(…)`); `html[data-density]` is a second,
 * JS-set path — `densityInitScript` (lib/density.ts) sets it before first paint on a full reload of /work, and this effect keeps it
 * in step with client navigation (set on mount, cleared on unmount).
 */
export function DensityMarker() {
  useLayoutEffect(() => {
    const html = document.documentElement;
    html.dataset.density = "compact";
    return () => {
      delete html.dataset.density;
    };
  }, []);
  return <span hidden data-density-marker="compact" />;
}
