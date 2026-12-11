"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";

export interface LinePoint {
  /** Stable key, e.g. "2026-12-08". */
  key: string;
  /** Axis / tooltip label, e.g. "Dec 8". */
  label: string;
  value: number;
}

const HEIGHT = 240;
const PAD = { top: 16, right: 12, bottom: 32, left: 36 };

/** Round the axis max up to a friendly number (≥ 4 so a few leads don't fill the chart). */
function niceMax(max: number) {
  if (max <= 4) return 4;
  const pow = 10 ** Math.floor(Math.log10(max));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s * 4 >= max) ?? pow * 10;
  return step * 4;
}

/**
 * Single-series area line (Figma "Leads & visitors", visitors not tracked yet → one series, no legend).
 * Crosshair snaps to the nearest day; arrow keys move it when focused; values are also in a hidden table.
 */
export function LineChart({
  points,
  title,
  valueLabel,
  labelHeader,
  emptyText,
  dimmed = false,
  className,
}: {
  points: LinePoint[];
  /** Accessible name of the chart. */
  title: string;
  valueLabel: string;
  labelHeader: string;
  emptyText?: string;
  /** Refetching: keep the previous frame at reduced opacity. */
  dimmed?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const gradientId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = points.length;
  const max = niceMax(Math.max(0, ...points.map((p) => p.value)));
  const plotW = Math.max(0, width - PAD.left - PAD.right);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW);
  const y = (v: number) => PAD.top + plotH - (v / max) * plotH;

  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join("");
  const area = n ? `${line}L${x(n - 1).toFixed(1)},${y(0)}L${x(0).toFixed(1)},${y(0)}Z` : "";
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f));
  const xTickCount = Math.min(n, width < 480 ? 3 : 5);
  const xTicks = n
    ? Array.from({ length: xTickCount }, (_, k) => Math.round((k / Math.max(1, xTickCount - 1)) * (n - 1)))
    : [];
  const empty = points.every((p) => p.value === 0);

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    if (!n || !plotW) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rel = (e.clientX - rect.left - PAD.left) / plotW;
    setActive(Math.max(0, Math.min(n - 1, Math.round(rel * (n - 1)))));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!n) return;
    const keys: Record<string, (i: number) => number> = {
      ArrowRight: (i) => Math.min(n - 1, i + 1),
      ArrowLeft: (i) => Math.max(0, i - 1),
      Home: () => 0,
      End: () => n - 1,
    };
    const move = keys[e.key];
    if (!move) return;
    e.preventDefault();
    setActive((i) => move(i ?? n - 1));
  };

  const activePoint = active !== null ? points[active] : null;
  const tipLeft = active !== null ? Math.min(Math.max(x(active), 70), width - 70) : 0;

  return (
    <div className={cn("relative", className)}>
      <div
        ref={ref}
        role="group"
        aria-label={title}
        tabIndex={0}
        onPointerMove={onPointer}
        onPointerLeave={() => setActive(null)}
        onFocus={() => setActive((i) => i ?? (n ? n - 1 : null))}
        onBlur={() => setActive(null)}
        onKeyDown={onKey}
        className={cn(
          "relative h-[240px] w-full touch-pan-y rounded-md outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-indigo-400",
          dimmed && "opacity-50",
        )}
      >
        {width > 0 && (
          <svg width={width} height={HEIGHT} aria-hidden className="block overflow-visible">
            <defs>
              <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--color-lime-400)" stopOpacity="0.22" />
                <stop offset="100%" stopColor="var(--color-lime-400)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* recessive grid + y labels */}
            {yTicks.map((t, i) => (
              <g key={i}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className="stroke-ink-700" strokeWidth={1} />
                <text x={PAD.left - 10} y={y(t)} dy="0.32em" textAnchor="end" className="fill-ink-400 text-mono-tag">
                  {t}
                </text>
              </g>
            ))}
            {xTicks.map((i) => (
              <text
                key={i}
                x={x(i)}
                y={HEIGHT - 8}
                textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}
                className="fill-ink-400 text-mono-tag"
              >
                {points[i]!.label}
              </text>
            ))}
            {n > 0 && (
              <>
                <path d={area} fill={`url(#${gradientId})`} />
                <path d={line} fill="none" className="stroke-lime-400" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              </>
            )}
            {activePoint && active !== null && (
              <g>
                <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={y(0)} className="stroke-ink-500" strokeWidth={1} />
                <circle cx={x(active)} cy={y(activePoint.value)} r={5} className="fill-lime-400 stroke-ink-900" strokeWidth={2} />
              </g>
            )}
          </svg>
        )}
        {empty && emptyText && (
          <p className="pointer-events-none absolute inset-x-0 top-[40%] text-center text-body-s text-ink-400">{emptyText}</p>
        )}
        {activePoint && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-md bg-paper-50 px-3 py-2 shadow-[0_12px_32px_rgb(0_0_0/0.45)]"
            style={{ left: tipLeft }}
          >
            <p className="text-label-m text-ink-950 tabular-nums">
              {activePoint.value} <span className="text-label-s text-ink-500">{valueLabel}</span>
            </p>
            <p className="text-mono-tag text-ink-500">{activePoint.label}</p>
          </div>
        )}
      </div>

      {/* Table view for screen readers */}
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">{labelHeader}</th>
            <th scope="col">{valueLabel}</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.key}>
              <td>{p.label}</td>
              <td>{p.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
