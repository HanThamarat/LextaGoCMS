import { useId } from "react";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

/** Round country flag for a locale (inline SVG — emoji flags don't render on Windows). */
export function Flag({ locale, size = 24, className }: { locale: Locale; size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block shrink-0 overflow-hidden rounded-full ring-1 ring-white/15", className)}
      style={{ width: size, height: size }}
    >
      {locale === "en" && <FlagUK />}
      {locale === "th" && <FlagTH />}
      {locale === "ru" && <FlagRU />}
    </span>
  );
}

const svgProps = { width: "100%", height: "100%", preserveAspectRatio: "xMidYMid slice" } as const;

function FlagUK() {
  const id = useId();
  return (
    <svg viewBox="0 0 60 30" {...svgProps}>
      <clipPath id={`${id}-t`}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${id}-t)`} stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

function FlagTH() {
  return (
    <svg viewBox="0 0 9 6" {...svgProps}>
      <rect width="9" height="6" fill="#A51931" />
      <rect y="1" width="9" height="4" fill="#F4F5F8" />
      <rect y="2" width="9" height="2" fill="#2D2A4A" />
    </svg>
  );
}

function FlagRU() {
  return (
    <svg viewBox="0 0 9 6" {...svgProps}>
      <rect width="9" height="2" fill="#FFFFFF" />
      <rect y="2" width="9" height="2" fill="#0039A6" />
      <rect y="4" width="9" height="2" fill="#D52B1E" />
    </svg>
  );
}
