import { localeMeta, type Locale } from "@/i18n/config";

export type Currency = "THB" | "USD" | "RUB";

/**
 * Baht per 1 unit of each currency. Prices are stored in THB (what Fastwork charges)
 * and converted for display only — approximate, update now and then.
 * Last set: 2026-12.
 */
export const THB_PER_UNIT: Record<Currency, number> = { THB: 1, USD: 33, RUB: 0.41 };

/** Round converted prices to friendly steps (whole dollars, 50 ₽). */
const ROUND_TO: Record<Currency, number> = { THB: 1, USD: 1, RUB: 50 };

const formatters = new Map<string, Intl.NumberFormat>();
function formatter(locale: Locale, currency: Currency) {
  const key = `${locale}:${currency}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(localeMeta[locale].htmlLang, {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      maximumFractionDigits: 0,
    });
    formatters.set(key, f);
  }
  return f;
}

/** Format a THB amount in the locale's currency: 4000 → "$121" (en) · "฿4,000" (th) · "9 750 ₽" (ru). */
export function formatPrice(amountTHB: number, locale: Locale, currency: Currency = localeMeta[locale].currency) {
  const step = ROUND_TO[currency];
  const value = Math.round(amountTHB / THB_PER_UNIT[currency] / step) * step;
  return formatter(locale, currency).format(value);
}

/** True when `locale` shows prices converted from THB (so the real charge should be stated). */
export function isConverted(locale: Locale) {
  return localeMeta[locale].currency !== "THB";
}

/** Replace `{price:1500}` tokens in dictionary copy with formatted prices. */
export function formatPrices(text: string, locale: Locale) {
  return text.replace(/\{price:(\d+)\}/g, (_, thb: string) => formatPrice(Number(thb), locale));
}

/** Fill `{name}` placeholders in dictionary copy: interpolate("Hi, {name}", { name: "Han" }). */
export function interpolate(text: string, vars: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}
