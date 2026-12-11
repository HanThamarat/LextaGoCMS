"use client";

import { useSyncExternalStore } from "react";
import { interpolate } from "@/lib/format";
import { lastSignIn } from "@/lib/lastSignIn";

/** "Welcome back, Han" — the name comes from the last sign-in on this browser; generic on first visit/SSR. */
export function WelcomeTitle({ title, titleNamed }: { title: string; titleNamed: string }) {
  const name = useSyncExternalStore(lastSignIn.subscribe, lastSignIn.get, () => null);
  return <>{name ? interpolate(titleNamed, { name }) : title}</>;
}
