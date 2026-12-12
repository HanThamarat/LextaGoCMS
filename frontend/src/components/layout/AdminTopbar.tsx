import type { ReactNode } from "react";

/** Figma: Admin/Topbar (5:1264) — h80: title (H3) + subtitle on the left, actions on the right. */
export function AdminTopbar({ title, subtitle, actions }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex min-h-20 compact:min-h-14 flex-wrap items-center justify-between gap-4 border-b border-ink-700 px-5 py-3 compact:py-2 lg:px-8 compact:lg:px-5">
      <div className="flex min-h-14 compact:min-h-10 min-w-0 flex-col justify-center gap-0.5">
        <h1 className="text-h3 text-paper-50">{title}</h1>
        {subtitle && <div className="text-body-s text-ink-300">{subtitle}</div>}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </header>
  );
}
