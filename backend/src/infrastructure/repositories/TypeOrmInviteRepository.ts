import { IsNull, MoreThan, type DataSource, type Repository } from "typeorm";
import type { Invite, InviteRepository, NewInvite } from "../../domain/team/Invite";
import { InviteSchema } from "../database/schemas/InviteSchema";

export class TypeOrmInviteRepository implements InviteRepository {
  private readonly repo: Repository<Invite>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(InviteSchema);
  }

  create(data: NewInvite): Promise<Invite> {
    return this.repo.save(this.repo.create(data));
  }

  findById(id: string): Promise<Invite | null> {
    return this.repo.findOneBy({ id });
  }

  findValidByToken(tokenHash: string, now: Date): Promise<Invite | null> {
    return this.repo.findOneBy({ tokenHash, acceptedAt: IsNull(), revokedAt: IsNull(), expiresAt: MoreThan(now) });
  }

  listOpen(): Promise<Invite[]> {
    return this.repo.find({ where: { acceptedAt: IsNull(), revokedAt: IsNull() }, order: { createdAt: "ASC" } });
  }

  findOpenByEmail(email: string): Promise<Invite | null> {
    return this.repo.findOneBy({ email, acceptedAt: IsNull(), revokedAt: IsNull() });
  }

  countPending(now: Date): Promise<number> {
    return this.repo.countBy({ acceptedAt: IsNull(), revokedAt: IsNull(), expiresAt: MoreThan(now) });
  }

  async renew(id: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await this.repo.update({ id }, { tokenHash, expiresAt });
  }

  async markAccepted(id: string, at: Date): Promise<boolean> {
    const { affected } = await this.repo.update({ id, acceptedAt: IsNull(), revokedAt: IsNull() }, { acceptedAt: at });
    return (affected ?? 0) > 0;
  }

  async markRevoked(id: string, at: Date): Promise<boolean> {
    const { affected } = await this.repo.update({ id, acceptedAt: IsNull(), revokedAt: IsNull() }, { revokedAt: at });
    return (affected ?? 0) > 0;
  }
}
