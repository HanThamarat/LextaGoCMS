import multer from "multer";

/**
 * One file in memory, field name `file`. The use case checks the real type (magic bytes) and its
 * own size limit; this only stops oversized bodies early (→ 413 `file_too_large` in errorHandler).
 */
export function singleUpload(maxBytes: number) {
  return multer({ storage: multer.memoryStorage(), limits: { fileSize: maxBytes, files: 1 } }).single("file");
}
