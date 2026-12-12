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

/** "Dec 9" — a timestamp as a short calendar date in the browser's time zone. */
export function formatShortDate(iso: string, locale: Locale) {
  return new Intl.DateTimeFormat(localeMeta[locale].htmlLang, { month: "short", day: "numeric" }).format(new Date(iso));
}

/**
 * "2 hours ago" / "yesterday" / "in 6 days" (localised). Past 30 days it falls back to a short date.
 * Only call this once data exists in the browser — it reads the clock.
 */
export function formatRelative(iso: string, locale: Locale) {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000; // seconds, negative = past
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat(localeMeta[locale].htmlLang, { numeric: "auto" });
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86_400) return rtf.format(Math.round(diff / 3600), "hour");
  if (abs < 30 * 86_400) return rtf.format(Math.round(diff / 86_400), "day");
  return formatShortDate(iso, locale);
}

/** "Dec 10, 2026" — a timestamp as a calendar date with the year (browser time zone). */
export function formatLongDate(iso: string, locale: Locale) {
  return new Intl.DateTimeFormat(localeMeta[locale].htmlLang, { month: "short", day: "numeric", year: "numeric" }).format(new Date(iso));
}

/** ISO instant → value of an `<input type="datetime-local">` ("2026-12-15T09:00", browser time zone). */
export function toLocalInputValue(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** `<input type="datetime-local">` value → ISO instant, or null when empty / invalid. */
export function fromLocalInputValue(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** "14:05" — the time of day of a timestamp (browser time zone, locale's clock style). */
export function formatTime(value: string | number, locale: Locale) {
  return new Intl.DateTimeFormat(localeMeta[locale].htmlLang, { hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}
