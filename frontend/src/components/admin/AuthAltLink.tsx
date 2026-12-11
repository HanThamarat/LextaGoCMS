import { TextLink } from "@/components/ui/TextLink";

/** "Not an admin? Back to website ↗" — a muted prompt followed by a TextLink, under auth forms. */
export function AuthAltLink({
  prompt,
  label,
  href,
  arrow = false,
}: {
  prompt?: string;
  label: string;
  href: string;
  arrow?: boolean;
}) {
  return (
    <p className="flex flex-wrap items-center gap-1.5 text-body-s text-ink-400">
      {prompt}
      <TextLink href={href} arrow={arrow}>
        {label}
      </TextLink>
    </p>
  );
}
