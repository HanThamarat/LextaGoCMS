import type { DataSource, Repository } from "typeorm";
import type { NewTeamActivity, TeamActivity, TeamActivityRepository } from "../../domain/team/TeamActivity";
import { TeamActivitySchema } from "../database/schemas/TeamActivitySchema";

export class TypeOrmTeamActivityRepository implements TeamActivityRepository {
  private readonly repo: Repository<TeamActivity>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(TeamActivitySchema);
  }

  async record(entry: NewTeamActivity): Promise<void> {
    await this.repo.save(this.repo.create(entry));
  }

  async list(limit: number, offset: number): Promise<{ items: TeamActivity[]; total: number }> {
    const [items, total] = await this.repo.findAndCount({
      order: { createdAt: "DESC", id: "DESC" },
      take: limit,
      skip: offset,
    });
    return { items, total };
  }
}
