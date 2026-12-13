import { cn } from "@/lib/cn";
import type { Locale } from "@/i18n/config";
import { formatPrice, isConverted } from "@/lib/format";
import { Button } from "@/components/ui/Button";

/**
 * Fastwork package (Figma "Package card" in 03b Hire on Fastwork).
 * `priceFrom` is THB; shown in the locale's currency, with the real THB charge underneath when converted.
 */
export function PackageCard({
  category,
  title,
  description,
  priceFrom,
  href,
  featured = false,
  locale,
  labels,
}: {
  category: string;
  title: string;
  description: string;
  priceFrom: number;
  href: string;
  featured?: boolean;
  locale: Locale;
  /** `billedIn` contains a `{price}` placeholder. */
  labels: { mostBooked: string; from: string; book: string; billedIn: string };
}) {
  const converted = isConverted(locale);
  return (
    <article
      className={cn(
        "flex h-full flex-col gap-4 rounded-xl border p-7",
        featured ? "border-indigo-500 bg-indigo-500" : "border-ink-600 bg-ink-950",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className={cn("text-mono-tag", featured ? "text-lime-400" : "text-ink-300")}>{category}</p>
        {featured && (
          <span className="rounded-full bg-lime-400 px-2.5 py-1 text-label-s text-on-lime">{labels.mostBooked}</span>
        )}
      </div>
      <h3 className="text-h3 text-paper-50">{title}</h3>
      <p className={cn("text-body-s", featured ? "text-white/85" : "text-ink-300")}>{description}</p>
      <div className="mt-auto flex flex-col gap-1.5 pt-4">
        <p className="flex items-baseline gap-2">
          <span className={cn("text-body-s", featured ? "text-white/85" : "text-ink-400")}>{labels.from}</span>
          <span className="font-display text-[40px] leading-none font-semibold tracking-[-0.04em] text-white">
            {converted && "≈"}
            {formatPrice(priceFrom, locale)}
          </span>
        </p>
        {converted && (
          <p className={cn("text-label-s", featured ? "text-white/70" : "text-ink-400")}>
            {labels.billedIn.replace("{price}", formatPrice(priceFrom, locale, "THB"))}
          </p>
        )}
      </div>
      <Button href={href} variant={featured ? "accent" : "secondary"} className="self-start">
        {labels.book}
      </Button>
    </article>
  );
}
