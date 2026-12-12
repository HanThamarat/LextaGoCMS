import { cn } from "@/lib/cn";

/** Round avatar — indigo→lime gradient with initials (Figma sidebar user footer). */
export function Avatar({
  name,
  size = 36,
  pending = false,
  className,
}: {
  name: string;
  size?: number;
  /** Not signed up yet (pending invite) — dashed ring instead of the gradient. */
  pending?: boolean;
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-display font-semibold",
        pending
          ? "border border-dashed border-ink-500 text-ink-400"
          : "bg-linear-135 from-indigo-500 via-indigo-300 to-lime-400 text-ink-950",
        className,
      )}
    >
      {initials}
    </span>
  );
}
