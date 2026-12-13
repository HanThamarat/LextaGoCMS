"use client";

import { useEffect, useSyncExternalStore } from "react";
import { MonitorIcon, MoonIcon, SunIcon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { applyPreference, readPreference, savePreference, THEME_CHANGE_EVENT, type ThemePreference } from "@/lib/theme";

function subscribe(onChange: () => void) {
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const ICONS = { system: MonitorIcon, light: SunIcon, dark: MoonIcon } as const;

/** Appearance picker for Settings: System (follows the OS, live) · Light · Dark. */
export function ThemeSettings({ labels }: { labels: Record<ThemePreference, string> & { aria: string } }) {
  const pref = useSyncExternalStore(subscribe, readPreference, () => "system" as ThemePreference);

  // While on "System", react to the OS switching between light and dark.
  useEffect(() => {
    if (pref !== "system") return;
    const mq = matchMedia("(prefers-color-scheme: light)");
    const onChange = () => applyPreference("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [pref]);

  return (
    <div role="radiogroup" aria-label={labels.aria} className="grid grid-cols-3 gap-3">
      {(["system", "light", "dark"] as const).map((value) => {
        const Icon = ICONS[value];
        const selected = pref === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => savePreference(value)}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-2.5 rounded-lg border px-3 py-4 text-label-m transition-colors",
              selected
                ? "border-indigo-500 bg-indigo-500/12 text-paper-50"
                : "border-ink-700 bg-ink-950 text-ink-300 hover:border-ink-600 hover:text-paper-50",
            )}
          >
            <Icon size={20} className={selected ? "text-indigo-ink" : undefined} />
            {labels[value]}
          </button>
        );
      })}
    </div>
  );
}
