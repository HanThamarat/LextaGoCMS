/** "Lae Lay Grill!" → "lae-lay-grill" (non-Latin characters are dropped). Mirrors backend `slugify`. */
export function slugify(value: string, max = 80): string {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");
}
