import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
  /** Keep the header for screen readers only (e.g. a row-actions column). */
  hideHeader?: boolean;
}

/** Plain admin table (Figma "Recent leads & briefs"): mono uppercase headers, hairline rows, scrolls on small screens. */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  caption,
  className,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Visually hidden table caption. */
  caption: string;
  className?: string;
}) {
  return (
    <div data-lenis-prevent className={cn("-mx-6 overflow-x-auto px-6", className)}>
      <table className="w-full min-w-[640px] border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-ink-700">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cn("pb-4 text-mono-tag font-normal text-ink-400", c.className)}
              >
                {c.hideHeader ? <span className="sr-only">{c.header}</span> : c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b border-ink-700 last:border-b-0">
              {columns.map((c) => (
                <td key={c.key} className={cn("py-4 pr-4 text-body-s text-ink-200", c.className)}>
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
