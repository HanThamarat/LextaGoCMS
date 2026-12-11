"use client";

import { useEditorState } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import type { Editor } from "@tiptap/core";
import { BoldIcon, ItalicIcon, LinkIcon, TextIcon } from "@/components/ui/Icon";
import { ToolbarButton } from "@/components/ui/ToolbarButton";
import type { EditorLabels } from "./types";

/** Figma selection bubble (white chip): Bold · Italic · Link · Heading. */
export function EditorBubbleMenu({ editor, labels, onToggleLink }: { editor: Editor; labels: EditorLabels["toolbar"]; onToggleLink: () => void }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      link: e.isActive("link"),
      heading: e.isActive("heading", { level: 2 }),
    }),
  });
  return (
    <BubbleMenu
      editor={editor}
      options={{ placement: "top", offset: 8 }}
      shouldShow={({ editor: e, state }) => e.isEditable && !state.selection.empty && !e.isActive("codeBlock") && !e.isActive("image")}
      className="flex items-center gap-0.5 rounded-md bg-paper-50 p-1 shadow-xl"
    >
      <ToolbarButton tone="light" label={labels.bold} pressed={s.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
        <BoldIcon size={15} />
      </ToolbarButton>
      <ToolbarButton tone="light" label={labels.italic} pressed={s.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <ItalicIcon size={15} />
      </ToolbarButton>
      <ToolbarButton tone="light" label={labels.link} pressed={s.link} onClick={onToggleLink}>
        <LinkIcon size={15} />
      </ToolbarButton>
      <ToolbarButton tone="light" label={labels.styles.h2} pressed={s.heading} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
        <TextIcon size={15} />
      </ToolbarButton>
    </BubbleMenu>
  );
}
