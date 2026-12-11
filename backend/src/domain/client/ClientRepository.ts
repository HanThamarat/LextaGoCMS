import type { Client, ClientChanges, NewClient } from "./Client";

/** Port — implemented in infrastructure (TypeORM). */
export interface ClientRepository {
  create(data: NewClient): Promise<Client>;
  findById(id: string): Promise<Client | null>;
  /** Ordered by `sortOrder`. */
  findMany(): Promise<Client[]>;
  update(id: string, changes: ClientChanges): Promise<Client | null>;
  delete(id: string): Promise<boolean>;
  maxSortOrder(): Promise<number>;
  /** Sets `sortOrder` to each id's index, in one transaction. */
  reorder(ids: string[]): Promise<void>;
}
