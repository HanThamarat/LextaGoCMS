/** Port — random single-use tokens. Only the hash is stored; the raw token goes in the link. */
export interface TokenService {
  generate(): { token: string; hash: string };
  hash(token: string): string;
}
