"use client";

import { localeMeta, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate } from "@/lib/format";
import { selectCurrentUser } from "@/store/auth/authSlice";
import { useAppSelector } from "@/store/hooks";

/**
 * "Good afternoon, Han" / "Thursday, 10 December 2026" in the browser's time zone.
 * The session only exists in the browser (after GET /me), so the clock is never read during
 * prerender — no server/browser time mismatch.
 */
export function Greeting({
  part,
  locale,
  t,
}: {
  part: "title" | "date";
  locale: Locale;
  t: Dictionary["admin"]["dashboard"]["greeting"];
}) {
  const user = useAppSelector(selectCurrentUser);
  if (!user) return null;
  const now = new Date();
  if (part === "date") {
    return new Intl.DateTimeFormat(localeMeta[locale].htmlLang, { dateStyle: "full" }).format(now);
  }
  const hour = now.getHours();
  const key = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  return interpolate(t[key], { name: user.name.split(/\s+/)[0] ?? user.name });
}
