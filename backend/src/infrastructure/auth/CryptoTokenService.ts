import { createHash, randomBytes } from "node:crypto";
import type { TokenService } from "../../domain/auth/TokenService";

export class CryptoTokenService implements TokenService {
  generate() {
    const token = randomBytes(32).toString("base64url");
    return { token, hash: this.hash(token) };
  }

  hash(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
