import { localeMeta, type Locale } from "@/i18n/config";

/** "2026-12-08" → "Dec 8" (a calendar day — no time-zone shift). */
export function formatDay(day: string, locale: Locale, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  return new Intl.DateTimeFormat(localeMeta[locale].htmlLang, { ...opts, timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );
}

/** Relative or short date for timestamps ("Dec 8, 14:05"). */
export function formatDateTime(iso: string, locale: Locale) {
  return new Intl.DateTimeFormat(localeMeta[locale].htmlLang, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatNumber(n: number, locale: Locale) {
  return new Intl.NumberFormat(localeMeta[locale].htmlLang).format(n);
}
