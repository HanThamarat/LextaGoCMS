import type { JSONContent } from "@tiptap/core";
import type { EditorBridge } from "./types";

type KeyHandler = (event: KeyboardEvent) => boolean;
type Props = { uploadImage: (file: File) => Promise<string | null>; onChange: (doc: JSONContent, text: string) => void };

/**
 * Mutable glue between React and the TipTap extensions, which are built once. Holds the latest callbacks and DOM
 * elements so extensions and node views never call stale closures. Created with `useState(() => new EditorHost(…))`;
 * writes go through methods (the lint rules forbid mutating state values / reading ref-like fields during render).
 */
export class EditorHost {
  container: HTMLElement | null = null;
  private fileInput: HTMLInputElement | null = null;
  private upload: Props["uploadImage"];
  private keys: KeyHandler = () => false;
  onChange: Props["onChange"];
  /** What node views and the slash menu call. */
  readonly bridge: EditorBridge;

  constructor(init: Props) {
    this.upload = init.uploadImage;
    this.onChange = init.onChange;
    this.bridge = { uploadImage: (file) => this.upload(file), pickImage: () => this.fileInput?.click() };
  }

  /** Call after every render with the latest props. */
  sync(next: Props) {
    this.upload = next.uploadImage;
    this.onChange = next.onChange;
  }

  setContainer = (el: HTMLElement | null) => {
    this.container = el;
  };
  setFileInput = (el: HTMLInputElement | null) => {
    this.fileInput = el;
  };
  openFilePicker = () => this.fileInput?.click();
  /** The slash menu registers its ↑ ↓ Enter handler while it is open. */
  setKeyHandler = (handler: KeyHandler) => {
    this.keys = handler;
  };
  handleKey = (event: KeyboardEvent) => this.keys(event);
}
