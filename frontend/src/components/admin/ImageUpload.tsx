"use client";

import { useEffect, useMemo, useRef } from "react";
import { UploadIcon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import type { ProjectAccent } from "@/store/projects/types";
import { ProjectThumb } from "./ProjectThumb";

/**
 * Figma "Edit project" cover: preview + "Replace cover" + spec line. The file is only staged here;
 * the form uploads it on save. Shows the accent gradient when there's no image.
 */
export function ImageUpload({
  currentUrl,
  accent,
  fit,
  aspectClassName = "aspect-[16/10]",
  pendingFile,
  onPick,
  onRemove,
  labels,
  error,
  disabled,
}: {
  currentUrl: string | null;
  accent?: ProjectAccent;
  fit?: "cover" | "contain";
  aspectClassName?: string;
  pendingFile: File | null;
  onPick: (file: File) => void;
  onRemove: () => void;
  labels: { upload: string; replace: string; remove: string; hint: string; pending: string };
  error?: string | null;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrl = useMemo(() => (pendingFile ? URL.createObjectURL(pendingFile) : null), [pendingFile]);
  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const shown = previewUrl ?? currentUrl;

  return (
    <div className="flex flex-col gap-2">
      <div className={cn("group/cover relative overflow-hidden rounded-lg border border-ink-700", aspectClassName)}>
        <ProjectThumb coverUrl={shown} accent={accent} fit={fit} sizes="420px" className="absolute inset-0" />
        {!disabled && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={cn(
              "absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-ink-950/45 text-center transition-colors hover:bg-ink-950/60",
              "focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-indigo-400",
            )}
          >
            <span className="inline-flex items-center gap-2 text-label-s text-paper-50">
              <UploadIcon size={16} />
              {shown ? labels.replace : labels.upload}
            </span>
            <span className="text-body-s text-ink-200">{pendingFile ? labels.pending : labels.hint}</span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(file);
          e.target.value = ""; // same file can be picked again
        }}
      />
      {error && <p className="text-label-s text-coral-500">{error}</p>}
      {!disabled && shown && (
        <button type="button" onClick={onRemove} className="self-start text-label-s text-ink-400 transition-colors hover:text-coral-500">
          {labels.remove}
        </button>
      )}
    </div>
  );
}
