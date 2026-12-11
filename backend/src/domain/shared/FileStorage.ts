/** Port — where uploaded files live (local disk now, S3 or similar later). */
export interface FileStorage {
  /** Stores the bytes and returns the public URL path, e.g. `/api/uploads/projects/<id>.png`. */
  save(folder: string, data: Uint8Array, extension: string): Promise<string>;
  /** Deletes a file previously returned by `save`. Unknown URLs are ignored. */
  remove(url: string): Promise<void>;
}
