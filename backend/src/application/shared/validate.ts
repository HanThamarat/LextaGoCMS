import { CONTENT_LOCALES, type Localized } from "../../domain/shared/Localized";

/** Small input helpers shared by use cases. */
export function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Passwords are never trimmed — spaces are valid characters. */
export function password(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max + 1) : "";
}

/** Translated text from `{ en, th, ru }`. Missing locales come from `base` (or ""). */
export function localized(value: unknown, max: number, base?: Localized): Localized {
  const src = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const out = {} as Localized;
  for (const locale of CONTENT_LOCALES) {
    out[locale] = locale in src ? text(src[locale], max) : (base?.[locale] ?? "");
  }
  return out;
}

export const has = (obj: object, key: string) => Object.prototype.hasOwnProperty.call(obj, key);
