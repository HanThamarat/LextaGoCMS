"use client";

import { useRef } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { ImageIcon, TrashIcon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { ProjectThumb } from "./ProjectThumb";

/** Cover of a blog post — a wide image with "Change cover" on top, or a dashed "Add cover image" slot. Uploads right away (the post exists). */
export function PostCover({
  coverUrl,
  busy,
  disabled,
  error,
  labels,
  onPick,
  onRemove,
}: {
  coverUrl: string | null;
  busy: boolean;
  disabled: boolean;
  error: string | null;
  labels: Dictionary["admin"]["blog"]["editor"]["cover"];
  onPick: (file: File) => void;
  onRemove: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const pick = () => input.current?.click();
  return (
    <div className="flex flex-col gap-2">
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onPick(file);
        }}
      />
      {coverUrl ? (
        <div className="relative">
          <ProjectThumb coverUrl={coverUrl} className={cn("aspect-[16/7] w-full rounded-lg", busy && "opacity-60")} sizes="680px" />
          {!disabled && (
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <button
                type="button"
                onClick={pick}
                disabled={busy}
                className="inline-flex h-9 items-center gap-2 rounded-full bg-ink-950/85 px-4 text-label-s text-paper-50 backdrop-blur transition-colors hover:bg-ink-950 disabled:opacity-60"
              >
                {busy && <Spinner className="size-3.5" />}
                {busy ? labels.uploading : labels.change}
              </button>
              <button
                type="button"
                aria-label={labels.remove}
                title={labels.remove}
                onClick={onRemove}
                disabled={busy}
                className="grid size-9 place-items-center rounded-full bg-ink-950/85 text-coral-500 backdrop-blur transition-colors hover:bg-ink-950 disabled:opacity-60"
              >
                <TrashIcon size={15} />
              </button>
            </div>
          )}
        </div>
      ) : (
        !disabled && (
          <button
            type="button"
            onClick={pick}
            disabled={busy}
            className="flex aspect-[16/5] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-ink-600 text-ink-300 transition-colors hover:border-indigo-500 hover:text-paper-50 disabled:opacity-60"
          >
            {busy ? <Spinner className="size-5" /> : <ImageIcon size={20} />}
            <span className="text-label-s">{busy ? labels.uploading : labels.add}</span>
            <span className="text-body-s text-ink-400">{labels.hint}</span>
          </button>
        )
      )}
      {error && <p className="text-label-s text-coral-500">{error}</p>}
    </div>
  );
}
