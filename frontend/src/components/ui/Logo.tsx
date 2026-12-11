import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Figma: Logo/Mark — Primary (4:154, indigo tile) · Ink (ink tile, used on indigo backgrounds). */
export type LogoVariant = "primary" | "ink";

const markTile: Record<LogoVariant, string> = { primary: "fill-indigo-500", ink: "fill-ink-950" };

/** "L" + forward slash. */
export function LogoMark({
  size = 32,
  variant = "primary",
  className,
}: {
  size?: number;
  variant?: LogoVariant;
  className?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden className={className}>
      <rect width="120" height="120" rx="32" className={markTile[variant]} />
      <path d="M40 30V86H86" className="stroke-white" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M64 64L86 30"
        strokeWidth="14"
        strokeLinecap="round"
        className="origin-[75px_47px] stroke-lime-400 transition-transform duration-[800ms] ease-out-expo group-hover/logo:rotate-360"
      />
    </svg>
  );
}

/**
 * Figma: Logo/Lockup · On Dark (4:174).
 * `badge` renders the mono pill after the wordmark ("lextago ADMIN" in the admin sign-in / sidebar).
 */
export function Logo({
  size = "md",
  variant = "primary",
  tagline = false,
  badge,
  className,
}: {
  size?: "md" | "lg";
  variant?: LogoVariant;
  tagline?: boolean;
  badge?: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("group/logo inline-flex items-center gap-3", className)}>
      <LogoMark size={size === "lg" ? 52 : 36} variant={variant} />
      <span className="flex flex-col">
        <span
          className={cn(
            "font-display font-semibold tracking-[-0.04em] text-paper-50",
            size === "lg" ? "text-[30px] leading-8" : "text-2xl leading-7",
          )}
        >
          lextago
        </span>
        {tagline && <span className="text-[9px] leading-3 tracking-[0.3em] text-ink-400 font-mono">SOFTWARE STUDIO</span>}
      </span>
      {badge && (
        <span className="rounded-full border border-white/40 px-2 py-0.5 text-mono-tag text-paper-50">{badge}</span>
      )}
    </span>
  );
}
