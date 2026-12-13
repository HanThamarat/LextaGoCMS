import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Instrument Serif italic accent word inside a heading ("ship.", "moves", "together"). */
export function Accent({
  children,
  tone = "indigo",
  className,
}: {
  children: ReactNode;
  tone?: "indigo" | "lime" | "inherit";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "serif-accent pr-[0.06em]",
        tone === "indigo" && "text-indigo-ink",
        tone === "lime" && "text-lime-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}
