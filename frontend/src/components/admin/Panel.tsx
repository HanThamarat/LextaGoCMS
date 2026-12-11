import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Dashboard card: r20 (lg), ink-900, border ink-700, title row (H4-ish) + optional action. */
export function Panel({
  title,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("flex flex-col gap-6 rounded-lg border border-ink-700 bg-ink-900 p-6", className)}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-h4 text-paper-50">{title}</h2>
        {action}
      </header>
      <div className={cn("min-w-0", bodyClassName)}>{children}</div>
    </section>
  );
}

/** Centered muted message inside a Panel (no data yet / not connected). */
export function PanelEmpty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-md border border-dashed border-ink-700 px-6 py-10 text-center">
      <p className="max-w-sm text-body-s text-ink-400">{children}</p>
      {action}
    </div>
  );
}
