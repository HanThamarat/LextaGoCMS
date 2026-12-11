import { POST_LIMITS, type PostBody, type PostNode } from "../../domain/post/Post";
import { ValidationError } from "../../domain/shared/DomainError";

/**
 * Sanitizes the editor document (TipTap / ProseMirror JSON). Anything not whitelisted here — unknown nodes,
 * marks, attributes, `javascript:` links — is rejected or dropped, so the stored body is safe to render later.
 */
const BLOCKS = ["paragraph", "heading", "bulletList", "orderedList", "blockquote", "codeBlock", "horizontalRule", "image"];
const INLINE = ["text", "hardBreak"];

/** node type → child node types allowed inside. */
const CHILDREN: Record<string, readonly string[]> = {
  doc: BLOCKS,
  paragraph: INLINE,
  heading: INLINE,
  blockquote: BLOCKS, // the editor lets a quote/list item hold any block; MAX_DEPTH keeps nesting sane
  bulletList: ["listItem"],
  orderedList: ["listItem"],
  listItem: BLOCKS,
  codeBlock: ["text"],
  horizontalRule: [],
  image: [],
  hardBreak: [],
  text: [],
};

const MARKS = ["bold", "italic", "underline", "code", "link"];
const ALIGNS = ["left", "center", "right"];
const MAX_DEPTH = 8;
const MAX_NODES = 20_000;
const MAX_TEXT = 20_000;

const bad = (message = "The article content is not valid.") => new ValidationError(message, "invalid_body");

export function emptyBody(): PostBody {
  return { type: "doc", content: [] };
}

export function parsePostBody(value: unknown): PostBody {
  if (value === undefined || value === null) return emptyBody();
  if (typeof value !== "object" || Array.isArray(value)) throw bad();
  if (JSON.stringify(value).length > POST_LIMITS.bodyBytes) {
    throw new ValidationError("The article is too long.", "body_too_large");
  }
  const counter = { nodes: 0 };
  const doc = clean(value, "doc", 0, counter);
  return { type: "doc", content: doc.content ?? [] };
}

function clean(raw: unknown, expected: string, depth: number, counter: { nodes: number }): PostNode {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw bad();
  const src = raw as Record<string, unknown>;
  const type = src.type;
  if (type !== expected) throw bad();
  if (depth > MAX_DEPTH || ++counter.nodes > MAX_NODES) throw bad();

  const node: PostNode = { type: expected };

  if (expected === "text") {
    if (typeof src.text !== "string" || src.text.length === 0 || src.text.length > MAX_TEXT) throw bad();
    node.text = src.text;
    const marks = cleanMarks(src.marks);
    if (marks.length) node.marks = marks;
    return node;
  }

  const attrs = cleanAttrs(expected, src.attrs);
  if (attrs) node.attrs = attrs;

  const allowed = CHILDREN[expected];
  if (src.content !== undefined) {
    if (!Array.isArray(src.content)) throw bad();
    if (allowed.length === 0 && src.content.length > 0) throw bad();
    node.content = src.content.map((child) => {
      const childType = (child as { type?: unknown } | null)?.type;
      if (typeof childType !== "string" || !allowed.includes(childType)) throw bad();
      return clean(child, childType, depth + 1, counter);
    });
  }
  return node;
}

function cleanMarks(raw: unknown): NonNullable<PostNode["marks"]> {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) throw bad();
  const seen = new Set<string>();
  const out: NonNullable<PostNode["marks"]> = [];
  for (const mark of raw) {
    const type = (mark as { type?: unknown } | null)?.type;
    if (typeof type !== "string" || !MARKS.includes(type)) throw bad();
    if (seen.has(type)) continue;
    seen.add(type);
    if (type === "link") {
      const href = safeLink((mark as { attrs?: { href?: unknown } }).attrs?.href);
      if (!href) throw new ValidationError("A link in the article is not valid.", "invalid_link");
      out.push({ type, attrs: { href } });
    } else {
      out.push({ type });
    }
  }
  return out;
}

type Attrs = NonNullable<PostNode["attrs"]>;

function cleanAttrs(type: string, raw: unknown): Attrs | undefined {
  const src = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const align = typeof src.textAlign === "string" && ALIGNS.includes(src.textAlign) ? src.textAlign : null;

  switch (type) {
    case "paragraph":
      return align && align !== "left" ? { textAlign: align } : undefined;
    case "heading": {
      const level = Number(src.level);
      if (![1, 2, 3].includes(level)) throw bad();
      return align && align !== "left" ? { level, textAlign: align } : { level };
    }
    case "orderedList": {
      const start = Number(src.start);
      return Number.isInteger(start) && start > 1 && start < 10_000 ? { start } : undefined;
    }
    case "codeBlock": {
      const language = typeof src.language === "string" ? src.language.trim().slice(0, 30) : "";
      if (language && !/^[a-z0-9+#._-]+$/i.test(language)) throw bad();
      return language ? { language } : undefined;
    }
    case "image": {
      const imageSrc = safeImageSrc(src.src);
      if (!imageSrc) throw new ValidationError("An image in the article is not valid.", "invalid_image");
      const out: Attrs = { src: imageSrc };
      if (typeof src.alt === "string" && src.alt.trim()) out.alt = src.alt.trim().slice(0, 300);
      if (typeof src.caption === "string" && src.caption.trim()) out.caption = src.caption.trim().slice(0, 300);
      if (src.full === true) out.full = true;
      return out;
    }
    default:
      return undefined;
  }
}

/** http(s) or mailto links only. Returns null for anything else (`javascript:`, `data:` …). */
export function safeLink(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const raw = value.trim().slice(0, 500);
  if (!raw) return null;
  if (raw.startsWith("#") || raw.startsWith("/")) return raw.startsWith("//") ? null : raw;
  try {
    const url = new URL(raw);
    return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Uploaded images live on R2 (https) or, in dev, under `/api/uploads/`. */
function safeImageSrc(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (raw.length === 0 || raw.length > 500) return null;
  if (raw.startsWith("/api/uploads/")) return raw;
  try {
    return new URL(raw).protocol === "https:" ? raw : null;
  } catch {
    return null;
  }
}

/** Every image URL in the body — so a deleted post can clean up its files. */
export function imageUrls(body: PostBody): string[] {
  const urls: string[] = [];
  const walk = (nodes: PostNode[] | undefined) => {
    for (const node of nodes ?? []) {
      if (node.type === "image" && typeof node.attrs?.src === "string") urls.push(node.attrs.src);
      walk(node.content);
    }
  };
  walk(body.content);
  return urls;
}

/** Words in the body. Uses Intl.Segmenter so Thai (no spaces between words) counts properly. */
export function countWords(body: PostBody): number {
  const blocks: string[] = [];
  const walk = (nodes: PostNode[] | undefined) => {
    for (const node of nodes ?? []) {
      if (node.type === "paragraph" || node.type === "heading" || node.type === "codeBlock") {
        blocks.push((node.content ?? []).map((n) => (n.type === "text" ? n.text : " ")).join(""));
      } else {
        walk(node.content);
      }
    }
  };
  walk(body.content);
  const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
  let words = 0;
  for (const segment of segmenter.segment(blocks.join("\n"))) if (segment.isWordLike) words++;
  return words;
}
