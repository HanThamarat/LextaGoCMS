"use client";

import { cn } from "@/lib/cn";
import type { UserRole } from "@/store/auth/types";
import { ChevronDownIcon } from "./Icon";
import { RoleBadge } from "./RoleBadge";
import { SelectMenu, type SelectOption } from "./SelectMenu";

/** A RoleBadge you can change ("Admin ⌄") — the pill is the trigger of a `SelectMenu`. */
export function RoleSelect<R extends UserRole>({
  value,
  options,
  label,
  onValueChange,
  disabled,
  className,
}: {
  value: R;
  options: SelectOption<R>[];
  /** Accessible name, e.g. "Role of Ploy Srisuk". */
  label: string;
  onValueChange: (role: R) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <SelectMenu
      value={value}
      onValueChange={onValueChange}
      options={options}
      disabled={disabled}
      aria-label={label}
      className={cn("inline-flex", className)}
      triggerClassName="rounded-full"
    >
      {(selected) => (
        <RoleBadge role={value} className="pr-2.5">
          {selected?.label ?? value}
          <ChevronDownIcon size={13} />
        </RoleBadge>
      )}
    </SelectMenu>
  );
}
