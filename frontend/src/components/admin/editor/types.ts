import type { Dictionary } from "@/i18n/dictionaries/en";

export type EditorLabels = Dictionary["admin"]["blog"]["editor"];

/**
 * Callbacks the editor's node views and slash menu need from the page (image upload, file picker).
 * Passed as a mutable box so the extensions — built once — always call the latest functions.
 */
export interface EditorBridge {
  /** Validates, uploads to the API and returns the stored URL (null = failed, the page already told the user). */
  uploadImage: (file: File) => Promise<string | null>;
  /** Opens the file picker; the chosen image is inserted at the cursor. */
  pickImage: () => void;
}
