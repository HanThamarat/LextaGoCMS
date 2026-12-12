/** Mirrors backend domain/client/Client.ts. */
export const CLIENT_LIMITS = {
  name: 80,
  link: 500,
  logoBytes: 2 * 1024 * 1024,
} as const;

export interface Client {
  id: string;
  name: string;
  link: string | null;
  logoUrl: string | null;
  visible: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export type ClientInput = {
  name: string;
  link: string;
  visible: boolean;
};
