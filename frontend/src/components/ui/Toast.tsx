import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AlertIcon, CheckIcon, CloseIcon } from "./Icon";
import { IconButton } from "./IconButton";

export type ToastTone = "success" | "error";

const tones: Record<ToastTone, { chip: string; icon: ReactNode }> = {
  success: { chip: "bg-mint-500/16 text-mint-500", icon: <CheckIcon size={16} /> },
  error: { chip: "bg-coral-500/16 text-coral-500", icon: <AlertIcon size={16} /> },
};

/** A single toast card (ink-800, border, tinted icon chip like Notice). Stacking/timing lives in ToastProvider. */
export function Toast({
  tone = "success",
  title,
  children,
  dismissLabel,
  onDismiss,
  className,
}: {
  tone?: ToastTone;
  title: ReactNode;
  children?: ReactNode;
  dismissLabel: string;
  onDismiss: () => void;
  className?: string;
}) {
  const t = tones[tone];
  return (
    <div
      className={cn(
        "pointer-events-auto flex w-full items-start gap-3 rounded-md border border-ink-600 bg-ink-800 py-3 pr-2 pl-3.5 shadow-[0_24px_60px_rgb(0_0_0/0.5)]",
        className,
      )}
    >
      <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-sm", t.chip)}>
        {t.icon}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
        <p className="text-label-m text-paper-50">{title}</p>
        {children && <p className="text-body-s text-ink-300">{children}</p>}
      </div>
      <IconButton label={dismissLabel} onClick={onDismiss} className="size-8">
        <CloseIcon size={14} />
      </IconButton>
    </div>
  );
}
