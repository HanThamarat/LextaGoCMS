import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { ArrowUpRightIcon } from "./Icon";

/** Small indigo inline link ("Forgot password?", "Back to website ↗"). */
export type TextLinkProps = ComponentProps<typeof Link> & { arrow?: boolean };

export function TextLink({ arrow = false, className, children, ...props }: TextLinkProps) {
  return (
    <Link
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm text-label-s text-indigo-400 transition-colors hover:text-indigo-300",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500",
        className,
      )}
      {...props}
    >
      {children}
      {arrow && <ArrowUpRightIcon size={14} />}
    </Link>
  );
}
