import { Extension, mergeAttributes } from "@tiptap/core";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import { ReactNodeViewRenderer } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import bash from "highlight.js/lib/languages/bash";
import css from "highlight.js/lib/languages/css";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import python from "highlight.js/lib/languages/python";
import sql from "highlight.js/lib/languages/sql";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import { createLowlight } from "lowlight";
import { CodeBlockNodeView } from "./CodeBlockNodeView";
import { ImageNodeView } from "./ImageNodeView";
import type { EditorBridge, EditorLabels } from "./types";

const lowlight = createLowlight({ typescript, javascript, json, css, xml, bash, python, sql });

interface ViewOptions {
  labels: EditorLabels;
  bridge: EditorBridge;
}

/** Image block: adds `caption` and `full` (breakout width) and a React node view with its own toolbar. */
const PostImage = Image.extend<ViewOptions & { HTMLAttributes: Record<string, unknown>; inline: boolean; allowBase64: boolean; resize: false }>({
  addAttributes() {
    return {
      ...this.parent?.(),
      caption: { default: null },
      full: { default: false },
    };
  },
  renderHTML({ HTMLAttributes }) {
    return ["img", mergeAttributes(HTMLAttributes)];
  },
  addNodeView() {
    return ReactNodeViewRenderer(ImageNodeView);
  },
});

const PostCodeBlock = CodeBlockLowlight.extend<ViewOptions & Record<string, unknown>>({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockNodeView);
  },
});

/** Keeps pasted/typed links to the schemes the API accepts (http, https, mailto, relative). */
const allowedLink = (url: string) => /^(https?:|mailto:|\/(?!\/)|#)/i.test(url);

/**
 * Everything in here must exist in the backend body whitelist (`application/post/postBody.ts`):
 * headings 1–3, lists, quote, code block, divider, image, bold/italic/underline/code/link, text-align.
 * Strike, h4–h6 etc. are switched off on purpose — the API would reject them.
 */
export function createExtensions({ labels, bridge, extra }: { labels: EditorLabels; bridge: EditorBridge; extra: Extension[] }) {
  return [
    StarterKit.configure({
      heading: { levels: [1, 2, 3] },
      strike: false,
      codeBlock: false,
      link: {
        openOnClick: false,
        autolink: true,
        isAllowedUri: (url) => allowedLink(url),
      },
    }),
    PostCodeBlock.configure({ lowlight, defaultLanguage: null, labels, bridge }),
    PostImage.configure({ inline: false, allowBase64: false, labels, bridge }),
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    Placeholder.configure({ placeholder: labels.bodyPlaceholder }),
    ...extra,
  ];
}
