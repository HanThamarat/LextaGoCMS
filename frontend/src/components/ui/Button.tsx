import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ArrowRightIcon, ArrowUpRightIcon } from "./Icon";

/** Figma: Button (4:530) — Variant: Primary | Accent | Secondary | Ghost, State: Default | Hover */
export type ButtonVariant = "primary" | "accent" | "secondary" | "ghost";
export type ButtonSize = "md" | "lg";

const variantStyles: Record<ButtonVariant, { root: string; fill: string; chip: string }> = {
  primary: {
    root: "bg-indigo-500 text-white",
    fill: "bg-indigo-400",
    chip: "bg-lime-400 text-ink-950",
  },
  accent: {
    root: "bg-lime-400 text-ink-950",
    fill: "bg-lime-300",
    chip: "bg-ink-950 text-lime-400",
  },
  secondary: {
    root: "border border-ink-600 text-paper-50",
    fill: "bg-ink-800",
    chip: "bg-indigo-500 text-white",
  },
  ghost: {
    root: "text-paper-50",
    fill: "bg-ink-800",
    chip: "bg-indigo-500 text-white",
  },
};

const sizeStyles: Record<ButtonSize, { root: string; chip: string; icon: number }> = {
  md: { root: "h-11 compact:h-8 gap-2.5 compact:gap-2 pl-5 compact:pl-4 pr-1.5", chip: "size-8 compact:size-6", icon: 15 },
  lg: { root: "h-14 compact:h-10 gap-3 pl-6 compact:pl-5 pr-2", chip: "size-10 compact:size-7", icon: 18 },
};

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Show the round arrow chip (default true). */
  arrow?: boolean;
  /** Replaces the arrow chip content, e.g. a spinner or check. */
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
};

type ButtonAsButton = CommonProps & Omit<ComponentProps<"button">, keyof CommonProps> & { href?: undefined };
type ButtonAsLink = CommonProps & Omit<ComponentProps<typeof Link>, keyof CommonProps> & { href: string };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button(props: ButtonProps) {
  const { variant = "primary", size = "lg", arrow = true, icon, className, children, ...rest } = props;
  const v = variantStyles[variant];
  const s = sizeStyles[size];

  const classes = cn(
    "group/btn relative isolate inline-flex shrink-0 items-center overflow-hidden rounded-full text-label-m whitespace-nowrap",
    "transition-transform duration-200 ease-out-expo active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
    v.root,
    s.root,
    !arrow && !icon && "pr-6 compact:pr-4",
    className,
  );

  const content = (
    <>
      {/* bg fills from the left on hover */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10 origin-left scale-x-0 transition-transform duration-[450ms] ease-out-expo group-hover/btn:scale-x-100",
          v.fill,
        )}
      />
      <span>{children}</span>
      {(arrow || icon) && (
        <span
          aria-hidden
          className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-full", s.chip, v.chip)}
        >
          {icon ?? (
            <>
              <ArrowRightIcon
                size={s.icon}
                className="transition-transform duration-[450ms] ease-out-expo group-hover/btn:translate-x-6"
              />
              <ArrowUpRightIcon
                size={s.icon}
                className="absolute -translate-x-6 transition-transform duration-[450ms] ease-out-expo group-hover/btn:translate-x-0"
              />
            </>
          )}
        </span>
      )}
    </>
  );

  if (rest.href !== undefined) {
    const { href, ...linkProps } = rest as Omit<ButtonAsLink, keyof CommonProps>;
    const external = /^https?:\/\//.test(href);
    return (
      <Link
        href={href}
        className={classes}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...linkProps}
      >
        {content}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = rest as Omit<ButtonAsButton, keyof CommonProps>;
  return (
    <button type={type} className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
