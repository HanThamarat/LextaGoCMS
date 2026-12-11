import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Mono uppercase label above section titles ("WHAT WE DO"). */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-mono-tag text-lime-400", className)}>{children}</p>;
}
