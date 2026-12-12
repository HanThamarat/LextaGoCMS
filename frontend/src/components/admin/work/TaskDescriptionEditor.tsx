"use client";

import type { Editor, JSONContent } from "@tiptap/core";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useMemo, useState } from "react";
import { LinkBar } from "@/components/admin/editor/LinkBar";
import type { EditorLabels } from "@/components/admin/editor/types";
import { BoldIcon, CodeIcon, ItalicIcon, LinkIcon, ListIcon, ListOrderedIcon, QuoteIcon, RedoIcon, UnderlineIcon, UndoIcon } from "@/components/ui/Icon";
import { ToolbarButton } from "@/components/ui/ToolbarButton";
import { cn } from "@/lib/cn";

/** True when the document has no text (only empty paragraphs) → stored as null. */
export function isBlankDoc(doc: JSONContent): boolean {
  const hasContent = (n: JSONContent): boolean => n.type === "text" || n.type === "horizontalRule" || !!n.content?.some(hasContent);
  return !hasContent(doc);
}

const allowedLink = (url: string) => /^(https?:|mailto:|\/(?!\/)|#)/i.test(url);

/**
 * Compact rich-text field for a task's description (Jira-style): bold / italic / underline, link, inline code,
 * bullet + numbered lists, quote, code block, undo / redo. Everything it can produce is on the API's body whitelist
 * (`application/post/postBody.ts`, minus images): headings are off here, strike and dividers are off.
 * Uncontrolled — `value` is only the starting document; edits come out through `onChange` (null = blank).
 */
export function TaskDescriptionEditor({
  value,
  editable,
  label,
  placeholder,
  labels,
  onChange,
}: {
  value: JSONContent | null;
  editable: boolean;
  label: string;
  placeholder: string;
  labels: EditorLabels;
  onChange: (doc: JSONContent | null) => void;
}) {
  const [linkOpen, setLinkOpen] = useState(false);
  const extensions = useMemo(
    () => [
      StarterKit.configure({
        heading: false,
        strike: false,
        horizontalRule: false,
        link: { openOnClick: false, autolink: true, isAllowedUri: (url) => allowedLink(url) },
      }),
      Placeholder.configure({ placeholder }),
    ],
    [placeholder],
  );
  const editor = useEditor({
    extensions,
    content: value ?? undefined,
    editable,
    immediatelyRender: false, // SSR-safe (Next)
    editorProps: {
      attributes: { class: "post-prose min-h-44 compact:min-h-32 px-4 compact:px-3 py-3 compact:py-2 text-body-m [&>*+*]:mt-2", role: "textbox", "aria-multiline": "true", "aria-label": label },
    },
    onUpdate: ({ editor: e }) => {
      const doc = e.getJSON();
      onChange(isBlankDoc(doc) ? null : doc);
    },
  });

  return (
    <div className="flex flex-col gap-2">
      <span className="text-label-s text-ink-300">{label}</span>
      <div
        className={cn(
          "overflow-hidden rounded-md border border-ink-700 bg-ink-900 transition-[border-color,box-shadow] duration-200",
          "focus-within:border-indigo-500 focus-within:shadow-[0_0_0_4px_rgb(91_75_255/0.35)]",
        )}
      >
        {editor && editable && (
          <>
            <Toolbar editor={editor} labels={labels.toolbar} linkOpen={linkOpen} onToggleLink={() => setLinkOpen((v) => !v)} />
            {linkOpen && <LinkBar editor={editor} labels={labels.link} onClose={() => setLinkOpen(false)} />}
          </>
        )}
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

function Divider() {
  return <span aria-hidden className="mx-1 h-5 w-px bg-ink-600" />;
}

function Toolbar({
  editor,
  labels,
  linkOpen,
  onToggleLink,
}: {
  editor: Editor;
  labels: EditorLabels["toolbar"];
  linkOpen: boolean;
  onToggleLink: () => void;
}) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      link: e.isActive("link"),
      canLink: !e.state.selection.empty || e.isActive("link"),
      code: e.isActive("code"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      codeBlock: e.isActive("codeBlock"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();
  return (
    <div role="toolbar" aria-label={labels.label} className="flex flex-wrap items-center gap-1 border-b border-ink-700 bg-ink-800 px-2.5 py-1.5">
      <ToolbarButton label={labels.bold} pressed={s.bold} disabled={s.codeBlock} onClick={() => run().toggleBold().run()}>
        <BoldIcon size={15} />
      </ToolbarButton>
      <ToolbarButton label={labels.italic} pressed={s.italic} disabled={s.codeBlock} onClick={() => run().toggleItalic().run()}>
        <ItalicIcon size={15} />
      </ToolbarButton>
      <ToolbarButton label={labels.underline} pressed={s.underline} disabled={s.codeBlock} onClick={() => run().toggleUnderline().run()}>
        <UnderlineIcon size={15} />
      </ToolbarButton>
      <Divider />
      <ToolbarButton label={labels.link} pressed={s.link || linkOpen} disabled={!s.canLink || s.codeBlock} onClick={onToggleLink}>
        <LinkIcon size={15} />
      </ToolbarButton>
      <ToolbarButton label={labels.code} pressed={s.code} disabled={s.codeBlock} onClick={() => run().toggleCode().run()}>
        <CodeIcon size={15} />
      </ToolbarButton>
      <Divider />
      <ToolbarButton label={labels.bulletList} pressed={s.bullet} onClick={() => run().toggleBulletList().run()}>
        <ListIcon size={15} />
      </ToolbarButton>
      <ToolbarButton label={labels.numberedList} pressed={s.ordered} onClick={() => run().toggleOrderedList().run()}>
        <ListOrderedIcon size={15} />
      </ToolbarButton>
      <ToolbarButton label={labels.styles.quote} pressed={s.quote} onClick={() => run().toggleBlockquote().run()}>
        <QuoteIcon size={15} />
      </ToolbarButton>
      <ToolbarButton label={labels.styles.code} pressed={s.codeBlock} onClick={() => run().toggleCodeBlock().run()}>
        <span aria-hidden className="font-mono text-[11px] leading-none font-semibold">{"{ }"}</span>
      </ToolbarButton>
      <Divider />
      <ToolbarButton label={labels.undo} disabled={!s.canUndo} onClick={() => run().undo().run()}>
        <UndoIcon size={15} />
      </ToolbarButton>
      <ToolbarButton label={labels.redo} disabled={!s.canRedo} onClick={() => run().redo().run()}>
        <RedoIcon size={15} />
      </ToolbarButton>
    </div>
  );
}
