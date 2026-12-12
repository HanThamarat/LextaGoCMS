import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { SearchIcon } from "./Icon";

/** Compact pill search field (Figma: "Search members"). `label` is the accessible name (visually hidden). */
export function SearchInput({
  label,
  className,
  id,
  ...props
}: Omit<ComponentProps<"input">, "type"> & { label: string }) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className={cn("relative", className)}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <SearchIcon size={16} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-400" />
      <input
        id={inputId}
        type="search"
        placeholder={label}
        className={cn(
          "h-11 w-full rounded-full border border-ink-600 bg-ink-950 pr-4 pl-10 text-body-s text-paper-50 placeholder:text-ink-400",
          "transition-[border-color,box-shadow] duration-200 outline-none",
          "focus:border-indigo-500 focus:shadow-[0_0_0_4px_rgb(91_75_255/0.35)]",
        )}
        {...props}
      />
    </div>
  );
}
