import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { FileStorage } from "../../domain/shared/FileStorage";

/**
 * Files on local disk (Docker volume `uploads`), served by Express at `publicPrefix`.
 * Swap for an S3 adapter implementing `FileStorage` when deploying to more than one box.
 */
export class LocalFileStorage implements FileStorage {
  constructor(
    private readonly rootDir: string,
    private readonly publicPrefix = "/api/uploads",
  ) {}

  async save(folder: string, data: Uint8Array, extension: string): Promise<string> {
    const safeFolder = folder.replace(/[^a-z0-9-]/gi, "");
    const safeExt = extension.replace(/[^a-z0-9]/gi, "");
    const name = `${randomUUID()}.${safeExt}`;
    await mkdir(path.join(this.rootDir, safeFolder), { recursive: true });
    await writeFile(path.join(this.rootDir, safeFolder, name), data);
    return `${this.publicPrefix}/${safeFolder}/${name}`;
  }

  async remove(url: string): Promise<void> {
    if (!url.startsWith(`${this.publicPrefix}/`)) return;
    const root = path.resolve(this.rootDir);
    const file = path.resolve(root, url.slice(this.publicPrefix.length + 1));
    if (!file.startsWith(root + path.sep)) return; // never leave the uploads folder
    await unlink(file).catch((err: NodeJS.ErrnoException) => {
      if (err.code !== "ENOENT") throw err;
    });
  }
}
