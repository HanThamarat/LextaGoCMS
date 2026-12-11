/** Client — a name + logo in the "Trusted by teams at" strip (Admin · Clients). Pure domain. */
export const CLIENT_LIMITS = {
  name: 80,
  link: 500,
  /** Logo: PNG / JPG, max 2 MB. */
  logoBytes: 2 * 1024 * 1024,
} as const;

export interface Client {
  id: string;
  /** Brand name — the same in every locale. Shown as text when there is no logo. */
  name: string;
  link: string | null;
  logoUrl: string | null;
  /** Hidden clients stay in the admin list but are not shown in the strip. */
  visible: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export type ClientContent = Pick<Client, "name" | "link" | "visible">;
export type NewClient = ClientContent & Pick<Client, "sortOrder">;
export type ClientChanges = Partial<ClientContent & Pick<Client, "logoUrl">>;
