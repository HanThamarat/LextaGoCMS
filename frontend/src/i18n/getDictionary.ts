import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { hasLocale, type Locale } from "./config";
import type { Dictionary } from "./dictionaries/en";

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./dictionaries/en").then((m) => m.en),
  th: () => import("./dictionaries/th").then((m) => m.th),
  ru: () => import("./dictionaries/ru").then((m) => m.ru),
};

/** Current locale from the `[lang]` root segment (server only). */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!hasLocale(value)) notFound();
  return value;
}

/** Dictionary for the current request's locale (server only). */
export async function getDictionary(): Promise<Dictionary> {
  return dictionaries[await getLocale()]();
}
