import { Extension, type Editor, type Range } from "@tiptap/core";
import Suggestion from "@tiptap/suggestion";
import type { ComponentType, SVGProps } from "react";
import { ImageIcon, ListIcon, ListOrderedIcon, MinusIcon, CodeIcon, QuoteIcon, TextIcon } from "@/components/ui/Icon";
import type { EditorBridge, EditorLabels } from "./types";

type IconType = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;

export interface SlashItem {
  id: string;
  title: string;
  hint: string;
  /** Text glyph ("H1") or an icon. */
  glyph?: string;
  Icon?: IconType;
  run: (editor: Editor, range: Range) => void;
}

/** What the React menu renders (set by the plugin, cleared on exit). */
export interface SlashState {
  items: SlashItem[];
  command: (item: SlashItem) => void;
  /** Caret position relative to the editor container. */
  top: number;
  left: number;
}

/** Figma "Slash menu (insert block)" — Heading 1 · Heading 2 · Body text · Image · Bullet list · Quote · Code block · Divider (+ Numbered list). */
export function buildSlashItems(labels: EditorLabels, bridge: EditorBridge): SlashItem[] {
  const i = labels.slash.items;
  const at = (editor: Editor, range: Range) => editor.chain().focus().deleteRange(range);
  return [
    { id: "h1", glyph: "H1", ...i.h1, run: (e, r) => at(e, r).setNode("heading", { level: 1 }).run() },
    { id: "h2", glyph: "H2", ...i.h2, run: (e, r) => at(e, r).setNode("heading", { level: 2 }).run() },
    { id: "body", Icon: TextIcon, ...i.body, run: (e, r) => at(e, r).setParagraph().run() },
    {
      id: "image",
      Icon: ImageIcon,
      ...i.image,
      run: (e, r) => {
        at(e, r).run();
        bridge.pickImage();
      },
    },
    { id: "bulletList", Icon: ListIcon, ...i.bulletList, run: (e, r) => at(e, r).toggleBulletList().run() },
    { id: "numberedList", Icon: ListOrderedIcon, ...i.numberedList, run: (e, r) => at(e, r).toggleOrderedList().run() },
    { id: "quote", Icon: QuoteIcon, ...i.quote, run: (e, r) => at(e, r).toggleBlockquote().run() },
    { id: "code", Icon: CodeIcon, ...i.code, run: (e, r) => at(e, r).toggleCodeBlock().run() },
    { id: "divider", Icon: MinusIcon, ...i.divider, run: (e, r) => at(e, r).setHorizontalRule().run() },
  ];
}

interface SlashOptions {
  items: SlashItem[];
  /** Called with the menu state, or null when it closes. Positioned relative to `container`. */
  onState: (state: SlashState | null) => void;
  container: () => HTMLElement | null;
  /** Arrow / Enter keys while the menu is open — return true when handled. */
  onKey: (event: KeyboardEvent) => boolean;
}

const matches = (item: SlashItem, query: string) => {
  const q = query.trim().toLowerCase();
  return !q || `${item.id} ${item.title} ${item.hint}`.toLowerCase().includes(q);
};

/** Typing `/` at the start of a line opens the block menu (TipTap Suggestion; the menu itself is React — see SlashMenu). */
export const SlashCommand = Extension.create<SlashOptions>({
  name: "slashCommand",

  addProseMirrorPlugins() {
    const options = this.options;
    return [
      Suggestion<SlashItem, SlashItem>({
        editor: this.editor,
        char: "/",
        startOfLine: true,
        allow: ({ editor }) => !editor.isActive("codeBlock"),
        items: ({ query }) => options.items.filter((item) => matches(item, query)),
        command: ({ editor, range, props }) => props.run(editor, range),
        render: () => {
          const show = (props: { items: SlashItem[]; command: (item: SlashItem) => void; clientRect?: (() => DOMRect | null) | null }) => {
            const rect = props.clientRect?.();
            const box = options.container()?.getBoundingClientRect();
            if (!rect || !box) return;
            options.onState({ items: props.items, command: props.command, top: rect.bottom - box.top + 8, left: Math.max(0, rect.left - box.left) });
          };
          return {
            onStart: show,
            onUpdate: show,
            onExit: () => options.onState(null),
            onKeyDown: ({ event }) => options.onKey(event),
          };
        },
      }),
    ];
  },
});
