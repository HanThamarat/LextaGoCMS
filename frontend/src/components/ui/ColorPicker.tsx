"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";

export interface ColorPickerPreset {
  /** Stored value: a preset name, or "" for "use the default". */
  value: string;
  label: string;
  /** Tailwind bg class for the swatch dot. */
  dot: string;
  /** Needed when `dot` reads a CSS variable (custom colours). */
  style?: CSSProperties;
}

export interface ColorPickerLabels {
  custom: string;
  hex: string;
  hue: string;
  area: string;
}

type Hsv = { h: number; s: number; v: number };

const HEX = /^#[0-9a-f]{6}$/i;
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

function hexToHsv(hex: string): Hsv {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

function hsvToHex({ h, s, v }: Hsv): string {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  const to = (x: number) => Math.round(x * 255).toString(16).padStart(2, "0");
  return `#${to(f(5))}${to(f(3))}${to(f(1))}`;
}

/** Drag area/slider: reports 0–1 positions while the pointer is down. */
function useDrag(onMove: (x: number, y: number) => void) {
  const ref = useRef<HTMLDivElement>(null);
  const handle = (e: PointerEvent<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    onMove(clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height));
  };
  return {
    ref,
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      handle(e);
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) handle(e);
    },
  };
}

/**
 * Preset swatches + a "custom" swatch that opens an inline picker (saturation/brightness area,
 * hue slider, hex field). `value` is a preset value or a `#rrggbb` string; onChange gets the same.
 */
export function ColorPicker({
  value,
  onChange,
  presets,
  labels,
  label,
  size = "md",
}: {
  value: string;
  onChange: (value: string) => void;
  presets: ColorPickerPreset[];
  labels: ColorPickerLabels;
  label: string;
  size?: "sm" | "md";
}) {
  const isCustom = HEX.test(value);
  const [open, setOpen] = useState(isCustom);
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(isCustom ? value : "#5b4bff"));
  const [hexText, setHexText] = useState(isCustom ? value : "#5b4bff");

  // Follow outside changes (form reset, picking a preset) without fighting the user's own drag.
  // Adjusting state during render (not in an effect) — see react.dev "storing information from previous renders".
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    if (HEX.test(value) && value.toLowerCase() !== hsvToHex(hsv)) {
      setHsv(hexToHsv(value));
      setHexText(value.toLowerCase());
    }
  }

  const commit = (next: Hsv) => {
    const hex = hsvToHex(next);
    setHsv(next);
    setHexText(hex);
    onChange(hex);
  };

  const area = useDrag((x, y) => commit({ ...hsv, s: x, v: 1 - y }));
  const hue = useDrag((x) => commit({ ...hsv, h: x * 360 }));

  const nudge = (e: KeyboardEvent, apply: (step: number) => Hsv) => {
    const step = e.shiftKey ? 0.1 : 0.02;
    const dir = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    commit(apply(dir * step));
  };

  const onHexChange = (raw: string) => {
    const text = ("#" + raw.replace(/[^0-9a-f]/gi, "")).slice(0, 7).toLowerCase();
    setHexText(text);
    if (HEX.test(text)) {
      setHsv(hexToHsv(text));
      onChange(text);
    }
  };

  const sw = size === "sm" ? "size-8 compact:size-7" : "size-9";
  const dot = size === "sm" ? "size-4 compact:size-3.5" : "size-4";
  const shape = size === "sm" ? "rounded-md" : "rounded-full";
  const dotShape = size === "sm" ? "rounded-sm" : "rounded-full";
  const pure = hsvToHex({ h: hsv.h, s: 1, v: 1 });

  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <span className="text-label-s text-ink-300">{label}</span>
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => {
          const selected = value === p.value;
          return (
            <button
              key={p.value || "default"}
              type="button"
              title={p.label}
              aria-label={p.label}
              aria-pressed={selected}
              onClick={() => onChange(p.value)}
              className={cn(
                "grid place-items-center border transition-colors",
                sw,
                shape,
                p.value === "" && "border-dashed",
                selected ? "border-paper-50" : "border-ink-600 hover:border-ink-400",
              )}
            >
              <span className={cn(dot, dotShape, p.dot)} style={p.style} />
            </button>
          );
        })}
        <button
          type="button"
          title={labels.custom}
          aria-label={labels.custom}
          aria-pressed={isCustom}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "grid place-items-center border transition-colors",
            sw,
            shape,
            isCustom ? "border-paper-50" : "border-ink-600 hover:border-ink-400",
          )}
        >
          <span
            className={cn(dot, dotShape)}
            style={{
              background: isCustom ? value : "conic-gradient(from 0deg, #ff4a4a, #ffb020, #d6ff4a, #2fd9a0, #5b4bff, #ff4ad6, #ff4a4a)",
            }}
          />
        </button>
      </div>

      {open && (
        <div className="flex w-full max-w-64 flex-col gap-3 rounded-md border border-ink-600 bg-ink-800 p-3">
          <div
            {...area}
            role="slider"
            tabIndex={0}
            aria-label={labels.area}
            aria-valuetext={hexText}
            aria-valuenow={Math.round(hsv.s * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp" || e.key === "ArrowDown") nudge(e, (d) => ({ ...hsv, v: clamp(hsv.v + d) }));
              else nudge(e, (d) => ({ ...hsv, s: clamp(hsv.s + d) }));
            }}
            className="relative h-32 w-full cursor-crosshair touch-none rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            style={{
              backgroundColor: pure,
              backgroundImage: "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
            }}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,.4)]"
              style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: hsvToHex(hsv) }}
            />
          </div>

          <div
            {...hue}
            role="slider"
            tabIndex={0}
            aria-label={labels.hue}
            aria-valuenow={Math.round(hsv.h)}
            aria-valuemin={0}
            aria-valuemax={360}
            onKeyDown={(e) => nudge(e, (d) => ({ ...hsv, h: clamp(hsv.h / 360 + d) * 360 }))}
            className="relative h-3 w-full cursor-pointer touch-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            style={{ background: "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,.4)]"
              style={{ left: `${(hsv.h / 360) * 100}%`, backgroundColor: pure }}
            />
          </div>

          <label className="flex items-center gap-2">
            <span className="text-label-s text-ink-300">{labels.hex}</span>
            <input
              value={hexText}
              onChange={(e) => onHexChange(e.target.value)}
              onBlur={() => setHexText(hsvToHex(hsv))}
              spellCheck={false}
              maxLength={7}
              inputMode="text"
              autoComplete="off"
              aria-invalid={!HEX.test(hexText)}
              className="h-8 min-w-0 flex-1 rounded-sm border border-ink-600 bg-ink-900 px-2 font-mono text-label-s uppercase text-paper-50 outline-none focus-visible:border-indigo-500"
            />
          </label>
        </div>
      )}
    </div>
  );
}
