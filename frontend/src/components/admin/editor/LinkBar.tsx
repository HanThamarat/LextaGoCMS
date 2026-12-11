"use client";

import type { Editor } from "@tiptap/core";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { CloseIcon } from "@/components/ui/Icon";
import type { EditorLabels } from "./types";

/** Adds https:// when there is no scheme. null = a scheme the API wouldn't accept (javascript:, data:…). */
export function normalizeHref(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  if (/^(https?:|mailto:|\/(?!\/)|#)/i.test(value)) return value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return null;
  return `https://${value}`;
}

/** The inline "Link address" row under the toolbar (no window.prompt). Mount it when open; it reads the current link once. */
export function LinkBar({ editor, labels, onClose }: { editor: Editor; labels: EditorLabels["link"]; onClose: () => void }) {
  const [value, setValue] = useState(() => (editor.getAttributes("link").href as string | undefined) ?? "");
  const [invalid, setInvalid] = useState(false);
  const hasLink = editor.isActive("link");

  const apply = () => {
    const href = normalizeHref(value);
    if (!href) {
      setInvalid(true);
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    onClose();
  };
  const remove = () => {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    onClose();
  };

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-ink-700 bg-ink-800 px-4 py-2">
      <input
        autoFocus
        type="url"
        inputMode="url"
        aria-label={labels.label}
        aria-invalid={invalid || undefined}
        placeholder={labels.placeholder}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setInvalid(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            apply();
          } else if (e.key === "Escape") {
            e.preventDefault();
            onClose();
            editor.commands.focus();
          }
        }}
        className="h-9 min-w-48 flex-1 rounded-sm border border-ink-600 bg-ink-950 px-3 text-body-s text-paper-50 outline-none placeholder:text-ink-400 focus:border-indigo-500 aria-invalid:border-coral-500"
      />
      <Button size="md" arrow={false} className="h-9 pl-4" onClick={apply}>
        {labels.apply}
      </Button>
      {hasLink && (
        <button type="button" onClick={remove} className="px-2 text-label-s text-coral-500 hover:underline">
          {labels.remove}
        </button>
      )}
      <IconButton label={labels.close} className="size-8" onClick={onClose}>
        <CloseIcon size={14} />
      </IconButton>
    </div>
  );
}
