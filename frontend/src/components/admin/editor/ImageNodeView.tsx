"use client";

import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { useRef, useState } from "react";
import { CloseIcon, ExpandIcon, TrashIcon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { interpolate } from "@/lib/format";
import type { EditorBridge, EditorLabels } from "./types";

/**
 * Figma "Image" block: selected = indigo frame + corner handles + size badge, with a floating toolbar
 * (Replace · Full · Alt text · delete) and an editable caption underneath. Read-only editors just show the figure.
 */
export function ImageNodeView({ node, selected, updateAttributes, deleteNode, editor, extension }: NodeViewProps) {
  const { labels, bridge } = extension.options as { labels: EditorLabels; bridge: EditorBridge };
  const l = labels.image;
  const editable = editor.isEditable;
  const { src, alt, caption, full } = node.attrs as { src: string; alt: string | null; caption: string | null; full: boolean };

  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [altOpen, setAltOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const replace = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    const url = await bridge.uploadImage(file);
    setBusy(false);
    if (url) {
      setSize(null);
      updateAttributes({ src: url });
    }
  };

  const showTools = editable && selected;

  return (
    <NodeViewWrapper className={cn("post-image relative my-6", full && "-mx-4 sm:-mx-10")} data-full={full ? "" : undefined}>
      <figure className="m-0">
        <div className={cn("relative rounded-md", showTools && "ring-2 ring-indigo-500")} data-drag-handle>
          {/* eslint-disable-next-line @next/next/no-img-element -- user-uploaded, any host (R2), natural size unknown */}
          <img
            src={src}
            alt={alt ?? ""}
            draggable={false}
            onLoad={(e) => setSize({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
            className={cn("block h-auto w-full rounded-md bg-ink-800", busy && "opacity-50")}
          />

          {showTools && (
            <>
              {/* corner handles — decorative, the frame shows what is selected */}
              {["-top-1 -left-1", "-top-1 -right-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((pos) => (
                <span key={pos} aria-hidden className={cn("absolute size-2 rounded-[2px] bg-paper-50 ring-1 ring-indigo-500", pos)} />
              ))}
              {size && (
                <span className="absolute right-3 bottom-3 rounded-sm bg-indigo-500 px-2 py-1 text-mono-tag text-white">
                  {interpolate(l.size, { width: size.width, height: size.height })}
                </span>
              )}
              <div
                contentEditable={false}
                className="absolute top-3 left-3 flex items-center gap-1 rounded-md border border-ink-600 bg-ink-900/95 p-1 text-label-s text-paper-50 shadow-lg backdrop-blur"
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg"
                  hidden
                  onChange={(e) => {
                    void replace(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                <ToolButton onClick={() => fileRef.current?.click()}>{busy ? l.uploading : l.replace}</ToolButton>
                <ToolButton pressed={Boolean(full)} onClick={() => updateAttributes({ full: !full })}>
                  <ExpandIcon size={14} />
                  {full ? l.normal : l.full}
                </ToolButton>
                <ToolButton pressed={altOpen} onClick={() => setAltOpen((v) => !v)}>
                  {l.altText}
                </ToolButton>
                <button
                  type="button"
                  aria-label={l.remove}
                  title={l.remove}
                  onClick={() => deleteNode()}
                  className="grid size-8 place-items-center rounded-sm text-coral-500 transition-colors hover:bg-coral-500/16"
                >
                  <TrashIcon size={15} />
                </button>
              </div>
              {altOpen && (
                <div contentEditable={false} className="absolute top-16 left-3 flex w-72 max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-md border border-ink-600 bg-ink-900 p-2 shadow-lg">
                  <input
                    autoFocus
                    aria-label={l.altText}
                    placeholder={l.altPlaceholder}
                    defaultValue={alt ?? ""}
                    maxLength={300}
                    onChange={(e) => updateAttributes({ alt: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === "Escape") {
                        e.preventDefault();
                        setAltOpen(false);
                      }
                    }}
                    className="h-9 min-w-0 flex-1 rounded-sm border border-ink-700 bg-ink-950 px-3 text-body-s text-paper-50 outline-none placeholder:text-ink-400 focus:border-indigo-500"
                  />
                  <button type="button" aria-label={labels.link.close} onClick={() => setAltOpen(false)} className="grid size-8 place-items-center rounded-sm text-ink-300 hover:bg-ink-800">
                    <CloseIcon size={14} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {(editable || caption) && (
          <figcaption contentEditable={false} className="mt-3 text-center">
            {editable ? (
              <input
                aria-label={l.caption}
                placeholder={l.caption}
                value={caption ?? ""}
                maxLength={300}
                onChange={(e) => updateAttributes({ caption: e.target.value })}
                className="w-full bg-transparent text-center text-body-s text-ink-400 outline-none placeholder:text-ink-500 focus:text-ink-200"
              />
            ) : (
              <span className="text-body-s text-ink-400">{caption}</span>
            )}
          </figcaption>
        )}
      </figure>
    </NodeViewWrapper>
  );
}

function ToolButton({ pressed, className, ...props }: React.ComponentProps<"button"> & { pressed?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-sm px-2.5 transition-colors hover:bg-ink-700",
        pressed && "bg-indigo-500/25 text-indigo-ink",
        className,
      )}
      {...props}
    />
  );
}
