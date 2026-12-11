"use client";

import { useEditorState } from "@tiptap/react";
import type { Editor } from "@tiptap/core";
import { useEffect, useRef, useState } from "react";
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ChevronDownIcon,
  CheckIcon,
  CodeIcon,
  ImageIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  RedoIcon,
  UnderlineIcon,
  UndoIcon,
} from "@/components/ui/Icon";
import { ToolbarButton } from "@/components/ui/ToolbarButton";
import { cn } from "@/lib/cn";
import type { EditorLabels } from "./types";

type StyleId = "h1" | "h2" | "h3" | "body" | "quote" | "code";
const STYLES: StyleId[] = ["h1", "h2", "h3", "body", "quote", "code"];
const STYLE_CLASS: Record<StyleId, string> = {
  h1: "text-h4 text-paper-50",
  h2: "text-label-m text-paper-50",
  h3: "text-label-s text-paper-50",
  body: "text-body-s text-ink-200",
  quote: "text-body-s text-ink-200 italic",
  code: "font-mono text-body-s text-ink-200",
};
const ALIGNS = ["left", "center", "right"] as const;
const ALIGN_ICON = { left: AlignLeftIcon, center: AlignCenterIcon, right: AlignRightIcon };

function applyStyle(editor: Editor, style: StyleId) {
  const chain = editor.chain().focus();
  if (style === "h1" || style === "h2" || style === "h3") chain.setHeading({ level: Number(style[1]) as 1 | 2 | 3 }).run();
  else if (style === "quote") chain.toggleBlockquote().run();
  else if (style === "code") chain.toggleCodeBlock().run();
  else {
    if (editor.isActive("blockquote")) chain.lift("blockquote");
    chain.setParagraph().run();
  }
}

/** Figma editor toolbar: text style ⌄ · B I U · link · code · lists · Image · divider · align · undo/redo. */
export function EditorToolbar({
  editor,
  labels,
  linkOpen,
  onToggleLink,
  onPickImage,
}: {
  editor: Editor;
  labels: EditorLabels["toolbar"];
  linkOpen: boolean;
  onToggleLink: () => void;
  onPickImage: () => void;
}) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      style: (e.isActive("heading", { level: 1 })
        ? "h1"
        : e.isActive("heading", { level: 2 })
          ? "h2"
          : e.isActive("heading", { level: 3 })
            ? "h3"
            : e.isActive("blockquote")
              ? "quote"
              : e.isActive("codeBlock")
                ? "code"
                : "body") as StyleId,
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      link: e.isActive("link"),
      canLink: !e.state.selection.empty || e.isActive("link"),
      code: e.isActive("code"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      inCode: e.isActive("codeBlock"),
      align: ((e.getAttributes("heading").textAlign ?? e.getAttributes("paragraph").textAlign ?? "left") as (typeof ALIGNS)[number]),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const AlignIcon = ALIGN_ICON[s.align];

  return (
    <div role="toolbar" aria-label={labels.label} className="flex flex-wrap items-center gap-1 border-b border-ink-700 bg-ink-800 px-3 py-2">
      <StyleMenu current={s.style} labels={labels} onPick={(style) => applyStyle(editor, style)} />
      <Divider />
      <ToolbarButton label={labels.bold} pressed={s.bold} disabled={s.inCode} onClick={() => editor.chain().focus().toggleBold().run()}>
        <BoldIcon size={15} />
      </ToolbarButton>
      <ToolbarButton label={labels.italic} pressed={s.italic} disabled={s.inCode} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <ItalicIcon size={15} />
      </ToolbarButton>
      <ToolbarButton label={labels.underline} pressed={s.underline} disabled={s.inCode} onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <UnderlineIcon size={15} />
      </ToolbarButton>
      <Divider />
      <ToolbarButton label={labels.link} pressed={s.link || linkOpen} disabled={!s.canLink || s.inCode} onClick={onToggleLink}>
        <LinkIcon size={15} />
      </ToolbarButton>
      <ToolbarButton label={labels.code} pressed={s.code} disabled={s.inCode} onClick={() => editor.chain().focus().toggleCode().run()}>
        <CodeIcon size={15} />
      </ToolbarButton>
      <Divider />
      <ToolbarButton label={labels.bulletList} pressed={s.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <ListIcon size={15} />
      </ToolbarButton>
      <ToolbarButton label={labels.numberedList} pressed={s.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <ListOrderedIcon size={15} />
      </ToolbarButton>
      <Divider />
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={onPickImage}
        className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-ink-600 px-2.5 text-label-s text-paper-50 transition-colors hover:bg-ink-700"
      >
        <ImageIcon size={15} />
        {labels.image}
      </button>
      <ToolbarButton label={labels.divider} onClick={() => editor.chain().focus().setHorizontalRule().run()}>
        <MinusIcon size={15} />
      </ToolbarButton>
      <Divider />
      <ToolbarButton
        label={labels.align}
        onClick={() => editor.chain().focus().setTextAlign(ALIGNS[(ALIGNS.indexOf(s.align) + 1) % ALIGNS.length]!).run()}
      >
        <AlignIcon size={15} />
      </ToolbarButton>
      <span className="ml-auto flex items-center gap-1">
        <ToolbarButton label={labels.undo} disabled={!s.canUndo} onClick={() => editor.chain().focus().undo().run()}>
          <UndoIcon size={15} />
        </ToolbarButton>
        <ToolbarButton label={labels.redo} disabled={!s.canRedo} onClick={() => editor.chain().focus().redo().run()}>
          <RedoIcon size={15} />
        </ToolbarButton>
      </span>
    </div>
  );
}

const Divider = () => <span aria-hidden className="mx-1 h-5 w-px bg-ink-600" />;

/** "Heading 2 ⌄" — the Figma text-style dropdown (each row previews its style). */
function StyleMenu({ current, labels, onPick }: { current: StyleId; labels: EditorLabels["toolbar"]; onPick: (style: StyleId) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={labels.textStyle}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-8 min-w-32 items-center justify-between gap-2 rounded-sm border border-ink-600 px-2.5 text-label-s text-paper-50 transition-colors hover:bg-ink-700"
      >
        {labels.styles[current]}
        <ChevronDownIcon size={14} className="text-ink-300" />
      </button>
      {open && (
        <div role="menu" className="absolute top-full left-0 z-30 mt-2 w-56 rounded-md border border-ink-700 bg-ink-900 p-1.5 shadow-2xl">
          {STYLES.map((style) => (
            <button
              key={style}
              type="button"
              role="menuitemradio"
              aria-checked={style === current}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onPick(style);
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-sm px-3 py-2 text-left transition-colors hover:bg-ink-800",
                style === current && "bg-indigo-500/16",
              )}
            >
              <span className={STYLE_CLASS[style]}>{labels.styles[style]}</span>
              {style === current && <CheckIcon size={14} className="text-lime-400" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

