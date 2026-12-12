"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { CloseIcon } from "./Icon";

/**
 * Tags field (Figma "Tags": mono pills with a lime dot). Enter or comma adds, Backspace on an
 * empty field removes the last one. Controlled — wire with react-hook-form `Controller`.
 */
export function TagInput({
  label,
  value,
  onChange,
  placeholder,
  removeLabel,
  maxLength,
  error,
  disabled,
}: {
  label: string;
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder: string;
  /** "Remove tag {tag}" */
  removeLabel: (tag: string) => string;
  maxLength: number;
  error?: string;
  disabled?: boolean;
}) {
  const id = useId();
  const [draft, setDraft] = useState("");

  const add = () => {
    const tag = draft.trim().replace(/,$/, "").trim();
    setDraft("");
    if (!tag || value.some((t) => t.toLowerCase() === tag.toLowerCase())) return;
    onChange([...value, tag]);
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add();
    } else if (e.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-label-s text-ink-300">
        {label}
      </label>
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {value.map((tag) => (
            <li
              key={tag}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-ink-600 pr-1.5 pl-3.5 text-mono-tag text-paper-50"
            >
              <span aria-hidden className="size-1.5 rounded-full bg-lime-400" />
              {tag}
              {!disabled && (
                <button
                  type="button"
                  aria-label={removeLabel(tag)}
                  onClick={() => onChange(value.filter((t) => t !== tag))}
                  className="grid size-6 place-items-center rounded-full text-ink-400 transition-colors hover:bg-ink-800 hover:text-paper-50"
                >
                  <CloseIcon size={12} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {!disabled && (
        <input
          id={id}
          value={draft}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKey}
          onBlur={add}
          aria-invalid={error ? true : undefined}
          className={cn(
            "h-12 compact:h-9 w-full rounded-md border border-ink-700 bg-ink-900 px-4 compact:px-3 text-body-s text-paper-50 placeholder:text-ink-400 outline-none",
            "transition-[border-color,box-shadow] duration-200 focus:border-indigo-500 focus:shadow-[0_0_0_4px_rgb(91_75_255/0.35)]",
            error && "border-coral-500",
          )}
        />
      )}
      {error && <p className="text-label-s text-coral-500">{error}</p>}
    </div>
  );
}
