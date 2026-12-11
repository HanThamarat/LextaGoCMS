import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AlertIcon, CheckIcon, LockIcon } from "./Icon";

/** Bordered info box with a tinted icon chip (Figma: sign-in lockout notice). Also used for form errors / success. */
export type NoticeTone = "info" | "success" | "error";

const tones: Record<NoticeTone, { chip: string; text: string; icon: ReactNode }> = {
  info: { chip: "bg-mint-500/16 text-mint-500", text: "text-ink-400", icon: <LockIcon size={16} /> },
  success: { chip: "bg-mint-500/16 text-mint-500", text: "text-ink-300", icon: <CheckIcon size={16} /> },
  error: { chip: "bg-coral-500/16 text-coral-500", text: "text-ink-200", icon: <AlertIcon size={16} /> },
};

export function Notice({
  tone = "info",
  icon,
  title,
  children,
  className,
}: {
  tone?: NoticeTone;
  icon?: ReactNode;
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const t = tones[tone];
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={cn("flex gap-2.5 rounded-md border border-ink-700 bg-ink-900 px-4 py-3.5", className)}
    >
      <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-sm", t.chip)}>
        {icon ?? t.icon}
      </span>
      <div className="flex flex-col gap-1 pt-0.5">
        {title && <p className="text-label-m text-paper-50">{title}</p>}
        <div className={cn("text-body-s", t.text)}>{children}</div>
      </div>
    </div>
  );
}
