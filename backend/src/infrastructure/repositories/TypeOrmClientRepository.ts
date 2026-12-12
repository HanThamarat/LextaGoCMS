import type { DataSource, Repository } from "typeorm";
import type { Client, ClientChanges, NewClient } from "../../domain/client/Client";
import type { ClientRepository } from "../../domain/client/ClientRepository";
import { ClientSchema } from "../database/schemas/ClientSchema";

export class TypeOrmClientRepository implements ClientRepository {
  private readonly repo: Repository<Client>;

  constructor(private readonly dataSource: DataSource) {
    this.repo = dataSource.getRepository(ClientSchema);
  }

  create(data: NewClient): Promise<Client> {
    return this.repo.save(this.repo.create(data));
  }

  findById(id: string): Promise<Client | null> {
    return this.repo.findOneBy({ id });
  }

  findMany(): Promise<Client[]> {
    return this.repo.find({ order: { sortOrder: "ASC", createdAt: "ASC" } });
  }

  async update(id: string, changes: ClientChanges): Promise<Client | null> {
    if (Object.keys(changes).length > 0) {
      const { affected } = await this.repo.update({ id }, changes);
      if (!affected) return null;
    }
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const { affected } = await this.repo.delete({ id });
    return Boolean(affected);
  }

  async maxSortOrder(): Promise<number> {
    const row = await this.repo
      .createQueryBuilder("c")
      .select("COALESCE(MAX(c.sort_order), -1)", "max")
      .getRawOne<{ max: number | string }>();
    return Number(row?.max ?? -1);
  }

  async reorder(ids: string[]): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      for (const [index, id] of ids.entries()) {
        await manager.update(ClientSchema, { id }, { sortOrder: index });
      }
    });
  }
}
