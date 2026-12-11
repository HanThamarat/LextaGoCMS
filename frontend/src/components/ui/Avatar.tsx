import { cn } from "@/lib/cn";

/** Round avatar — indigo→lime gradient with initials (Figma sidebar user footer). */
export function Avatar({ name, size = 36, className }: { name: string; size?: number; className?: string }) {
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
        "grid shrink-0 place-items-center rounded-full bg-linear-135 from-indigo-500 via-indigo-300 to-lime-400 font-display font-semibold text-ink-950",
        className,
      )}
    >
      {initials}
    </span>
  );
}
