import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import type { FileStorage } from "../../domain/shared/FileStorage";

export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  /** Public base URL of the bucket: custom domain or `https://pub-<hash>.r2.dev` (no trailing slash). */
  publicUrl: string;
}

const CONTENT_TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg" };

/** Cloudflare R2 (S3-compatible API). Objects are public through `publicUrl`; names are random UUIDs. */
export class R2FileStorage implements FileStorage {
  private readonly client: S3Client;

  constructor(private readonly config: R2Config) {
    this.client = new S3Client({
      region: "auto",
      endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
    });
  }

  async save(folder: string, data: Uint8Array, extension: string): Promise<string> {
    const safeFolder = folder.replace(/[^a-z0-9-]/gi, "");
    const safeExt = extension.replace(/[^a-z0-9]/gi, "");
    const key = `${safeFolder}/${randomUUID()}.${safeExt}`;
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.config.bucket,
        Key: key,
        Body: data,
        ContentType: CONTENT_TYPES[safeExt] ?? "application/octet-stream",
        CacheControl: "public, max-age=31536000, immutable", // a new upload always gets a new key
      }),
    );
    return `${this.config.publicUrl}/${key}`;
  }

  async remove(url: string): Promise<void> {
    const prefix = `${this.config.publicUrl}/`;
    if (!url.startsWith(prefix)) return; // not ours (e.g. an old local upload)
    const key = decodeURIComponent(url.slice(prefix.length));
    if (!key || key.includes("..")) return;
    await this.client.send(new DeleteObjectCommand({ Bucket: this.config.bucket, Key: key }));
  }
}
