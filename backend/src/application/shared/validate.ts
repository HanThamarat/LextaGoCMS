import { ValidationError } from "../../domain/shared/DomainError";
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

/** Optional http(s) link. Empty → null; a missing scheme becomes https://. */
export function optionalLink(value: unknown, max: number): string | null {
  const raw = text(value, max);
  if (!raw) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
    return url.toString();
  } catch {
    throw new ValidationError("Please enter a valid link.", "invalid_link");
  }
}

/** Detects the real image type from the first bytes — the client's MIME type and file name are not trusted. */
export function imageExtension(data: Uint8Array): "png" | "jpg" | null {
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((b, i) => data[i] === b)) return "png";
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "jpg";
  return null;
}
