import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";

/** Eyebrow + H2 title + subtitle at the top of every auth form (sign in / forgot / reset). */
export function AuthFormHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: ReactNode; subtitle: string }) {
  return (
    <header className="flex flex-col gap-2.5">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="text-h2 text-paper-50">{title}</h1>
      <p className="text-body-m text-ink-300">{subtitle}</p>
    </header>
  );
}
