import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Accent } from "./Accent";
import { Eyebrow } from "./Eyebrow";

/** Eyebrow + H1 title with a serif accent word + optional subtitle and action (top-right). */
export function SectionHeader({
  eyebrow,
  title,
  accent,
  subtitle,
  action,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", className)}>
      <div className="flex max-w-3xl flex-col gap-4">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="text-h1 text-paper-50">
          {title}
          {accent && (
            <>
              {" "}
              <Accent>{accent}</Accent>
            </>
          )}
        </h2>
        {subtitle && <p className="text-body-m text-ink-300">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
