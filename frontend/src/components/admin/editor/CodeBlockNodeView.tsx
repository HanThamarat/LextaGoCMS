"use client";

import { NodeViewContent, NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { useEffect, useState } from "react";
import { CheckIcon, CodeIcon, ChevronDownIcon, CopyIcon } from "@/components/ui/Icon";
import { SelectMenu } from "@/components/ui/SelectMenu";
import { CODE_LANGUAGES } from "./codeLanguages";
import type { EditorLabels } from "./types";

/** Figma code block: header (language picker · Copy), line-number gutter, syntax colours (see `.code-card` in globals.css). */
export function CodeBlockNodeView({ node, updateAttributes, editor, extension }: NodeViewProps) {
  const { labels } = extension.options as { labels: EditorLabels };
  const l = labels.codeBlock;
  const language = (node.attrs.language as string | null) ?? "";
  const lines = node.textContent.split("\n").length;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(node.textContent);
      setCopied(true);
    } catch {
      /* clipboard blocked (insecure context / permissions) — nothing to do */
    }
  };

  return (
    <NodeViewWrapper className="code-card theme-dark my-6 overflow-hidden rounded-md border border-ink-700 bg-ink-950">
      <div contentEditable={false} className="flex items-center justify-between gap-3 border-b border-ink-700 px-3 py-1.5 text-label-s text-ink-300">
        <span className="inline-flex items-center gap-2">
          <CodeIcon size={14} />
          <SelectMenu
            value={language}
            onValueChange={(value) => updateAttributes({ language: value || null })}
            options={[{ value: "", label: l.plain }, ...CODE_LANGUAGES]}
            disabled={!editor.isEditable}
            aria-label={l.language}
            triggerClassName="inline-flex items-center gap-1.5 rounded-sm px-1.5 py-1 text-label-s text-ink-200 transition-colors hover:bg-ink-800 hover:text-paper-50"
          >
            {(selected) => (
              <>
                {selected?.label}
                <ChevronDownIcon size={12} />
              </>
            )}
          </SelectMenu>
        </span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-sm px-1.5 py-1 transition-colors hover:bg-ink-800 hover:text-paper-50"
        >
          {copied ? <CheckIcon size={14} className="text-mint-500" /> : <CopyIcon size={14} />}
          {copied ? l.copied : l.copy}
        </button>
      </div>
      <div className="flex font-mono text-body-s">
        <div aria-hidden contentEditable={false} className="py-3 pr-3 pl-4 text-right text-ink-500 select-none">
          {Array.from({ length: lines }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        <pre className="m-0 min-w-0 flex-1 overflow-x-auto py-3 pr-4 text-ink-100">
          <NodeViewContent<"code"> as="code" />
        </pre>
      </div>
    </NodeViewWrapper>
  );
}
