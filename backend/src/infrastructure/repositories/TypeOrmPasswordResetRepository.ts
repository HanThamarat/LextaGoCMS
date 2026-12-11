import { IsNull, MoreThan, type DataSource, type Repository } from "typeorm";
import type { PasswordReset, PasswordResetRepository } from "../../domain/auth/PasswordReset";
import { PasswordResetSchema } from "../database/schemas/PasswordResetSchema";

export class TypeOrmPasswordResetRepository implements PasswordResetRepository {
  private readonly repo: Repository<PasswordReset>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(PasswordResetSchema);
  }

  create(data: Pick<PasswordReset, "userId" | "tokenHash" | "expiresAt">): Promise<PasswordReset> {
    return this.repo.save(this.repo.create(data));
  }

  findValid(tokenHash: string, now: Date): Promise<PasswordReset | null> {
    return this.repo.findOneBy({ tokenHash, usedAt: IsNull(), expiresAt: MoreThan(now) });
  }

  async markUsed(id: string, at: Date): Promise<boolean> {
    const { affected } = await this.repo.update({ id, usedAt: IsNull() }, { usedAt: at });
    return (affected ?? 0) > 0;
  }

  async invalidateForUser(userId: string, at: Date): Promise<void> {
    await this.repo.update({ userId, usedAt: IsNull() }, { usedAt: at });
  }
}
