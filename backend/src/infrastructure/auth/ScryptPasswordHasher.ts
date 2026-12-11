import { randomBytes, scrypt as scryptCb, timingSafeEqual, type ScryptOptions } from "node:crypto";
import type { PasswordHasher } from "../../domain/auth/PasswordHasher";

const scrypt = (pw: string, salt: Buffer, keylen: number, opts: ScryptOptions) =>
  new Promise<Buffer>((resolve, reject) =>
    scryptCb(pw, salt, keylen, opts, (err, key) => (err ? reject(err) : resolve(key))),
  );

const KEYLEN = 64;
const PARAMS = { N: 2 ** 15, r: 8, p: 1 } as const;
const maxmem = 64 * 1024 * 1024;

/**
 * scrypt from node:crypto — no native addon to build in Docker.
 * Stored as `scrypt$N$r$p$<salt b64>$<key b64>` so params can be raised later without breaking old hashes.
 */
export class ScryptPasswordHasher implements PasswordHasher {
  async hash(plain: string): Promise<string> {
    const salt = randomBytes(16);
    const key = await scrypt(plain.normalize("NFKC"), salt, KEYLEN, { ...PARAMS, maxmem });
    return ["scrypt", PARAMS.N, PARAMS.r, PARAMS.p, salt.toString("base64"), key.toString("base64")].join("$");
  }

  async verify(plain: string, stored: string): Promise<boolean> {
    const [algo, n, r, p, saltB64, keyB64] = stored.split("$");
    if (algo !== "scrypt" || !saltB64 || !keyB64) return false;
    const expected = Buffer.from(keyB64, "base64");
    const actual = await scrypt(plain.normalize("NFKC"), Buffer.from(saltB64, "base64"), expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
      maxmem,
    });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }
}
