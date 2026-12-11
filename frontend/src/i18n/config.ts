export const locales = ["en", "th", "ru"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

/**
 * Shown in the language dropdown. `label` is the native name.
 * `currency` = how prices are displayed (stored in THB, see lib/format `formatPrice`).
 */
export const localeMeta: Record<Locale, { label: string; short: string; htmlLang: string; currency: "USD" | "THB" | "RUB" }> = {
  en: { label: "English", short: "EN", htmlLang: "en", currency: "USD" },
  th: { label: "ไทย", short: "TH", htmlLang: "th", currency: "THB" },
  ru: { label: "Русский", short: "RU", htmlLang: "ru", currency: "RUB" },
};

export function hasLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
