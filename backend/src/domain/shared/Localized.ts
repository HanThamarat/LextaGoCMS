/** Content locales — mirror of frontend `i18n/config.ts`. */
export const CONTENT_LOCALES = ["en", "th", "ru"] as const;
export type ContentLocale = (typeof CONTENT_LOCALES)[number];

/** A translated text. `en` is always set; `th` / `ru` may be "" (the site falls back to `en`). */
export type Localized = Record<ContentLocale, string>;
