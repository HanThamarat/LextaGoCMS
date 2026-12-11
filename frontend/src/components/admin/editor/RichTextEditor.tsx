"use client";

import type { Editor, JSONContent } from "@tiptap/core";
import { EditorContent, useEditor } from "@tiptap/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { EditorBubbleMenu } from "./EditorBubbleMenu";
import { EditorHost } from "./EditorHost";
import { EditorToolbar } from "./EditorToolbar";
import { createExtensions } from "./extensions";
import { LinkBar } from "./LinkBar";
import { SlashMenu } from "./SlashMenu";
import { buildSlashItems, SlashCommand, type SlashState } from "./slashCommand";
import type { EditorLabels } from "./types";

const isImage = (file: File) => file.type === "image/png" || file.type === "image/jpeg";

/**
 * The article editor (TipTap). Toolbar + selection bubble + `/` block menu + image / code-block views.
 * Uncontrolled: `content` is only the starting document; changes come out through `onChange` (JSON + plain text).
 * Anything the editor can produce must be allowed by the API's body whitelist — see `extensions.ts`.
 */
export function RichTextEditor({
  content,
  editable,
  labels,
  uploadImage,
  onChange,
  header,
  children,
}: {
  content: JSONContent;
  editable: boolean;
  labels: EditorLabels;
  uploadImage: (file: File) => Promise<string | null>;
  onChange: (doc: JSONContent, text: string) => void;
  /** Rendered above the toolbar (e.g. the "← Posts · Draft · Saved" row). */
  header?: ReactNode;
  /** Rendered above the article column inside the card (cover, title…) — scrolls with the content. */
  children?: ReactNode;
}) {
  // Latest callbacks / elements for the extensions (built once) — see EditorHost
  const [host] = useState(() => new EditorHost({ uploadImage, onChange }));
  const editorRef = useRef<Editor | null>(null);
  const [slash, setSlash] = useState<SlashState | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);

  useEffect(() => {
    host.sync({ uploadImage, onChange });
  });

  const extensions = useMemo(
    () =>
      createExtensions({
        labels,
        bridge: host.bridge,
        extra: [
          SlashCommand.configure({
            items: buildSlashItems(labels, host.bridge),
            onState: setSlash,
            container: () => host.container,
            onKey: (event) => host.handleKey(event),
          }),
        ],
      }),
    [labels, host],
  );

  const insertImage = async (file: File, pos?: number) => {
    const url = await host.bridge.uploadImage(file);
    const editor = editorRef.current;
    if (!url || !editor) return;
    const node = { type: "image", attrs: { src: url } };
    if (pos === undefined) editor.chain().focus().insertContent(node).run();
    else editor.chain().focus().insertContentAt(pos, node).run();
  };

  const editor = useEditor({
    extensions,
    content,
    editable,
    immediatelyRender: false, // SSR-safe (Next)
    editorProps: {
      attributes: { class: "post-prose min-h-64", role: "textbox", "aria-multiline": "true", "aria-label": labels.bodyLabel },
      handlePaste: (_view, event) => {
        const file = Array.from(event.clipboardData?.files ?? []).find(isImage);
        if (!file) return false;
        void insertImage(file);
        return true;
      },
      handleDrop: (view, event, _slice, moved) => {
        const file = !moved ? Array.from(event.dataTransfer?.files ?? []).find(isImage) : undefined;
        if (!file) return false;
        event.preventDefault();
        const at = view.posAtCoords({ left: event.clientX, top: event.clientY });
        void insertImage(file, at?.pos);
        return true;
      },
    },
    onUpdate: ({ editor: e }) => host.onChange(e.getJSON(), e.getText({ blockSeparator: " " })),
  });

  useEffect(() => {
    editorRef.current = editor;
    editor?.setEditable(editable);
  }, [editor, editable]);

  return (
    <div
      ref={(el) => host.setContainer(el)}
      className="relative flex flex-col"
    >
      {header}
      {editor && editable && (
        <div className="sticky top-0 z-20">
          <EditorToolbar
            editor={editor}
            labels={labels.toolbar}
            linkOpen={linkOpen}
            onToggleLink={() => setLinkOpen((v) => !v)}
            onPickImage={() => host.openFilePicker()}
          />
          {linkOpen && <LinkBar editor={editor} labels={labels.link} onClose={() => setLinkOpen(false)} />}
        </div>
      )}
      <div className={cn("mx-auto w-full max-w-[680px] px-5 py-8 sm:px-8")}>
        {children}
        <EditorContent editor={editor} />
      </div>
      {editor && editable && <EditorBubbleMenu editor={editor} labels={labels.toolbar} onToggleLink={() => setLinkOpen(true)} />}
      <SlashMenu state={slash} labels={labels.slash} registerKeys={(handler) => host.setKeyHandler(handler)} />
      <input
        ref={(el) => host.setFileInput(el)}
        type="file"
        accept="image/png,image/jpeg"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void insertImage(file);
        }}
      />
    </div>
  );
}
