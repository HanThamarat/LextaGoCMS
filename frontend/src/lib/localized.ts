import type { Locale } from "@/i18n/config";
import type { Localized } from "@/store/projects/types";

/** Text in `locale`, falling back to English when that translation is empty. */
export function pick(text: Localized, locale: Locale): string {
  return text[locale] || text.en;
}
