import { ILike, type DataSource, type Repository } from "typeorm";
import type { NewUser, User, UserStatus } from "../../domain/user/User";
import type { MemberPatch, UserRepository } from "../../domain/user/UserRepository";
import { UserSchema } from "../database/schemas/UserSchema";

export class TypeOrmUserRepository implements UserRepository {
  private readonly repo: Repository<User>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(UserSchema);
  }

  count(): Promise<number> {
    return this.repo.count();
  }

  async list(filter: { search?: string; status?: UserStatus } = {}): Promise<User[]> {
    const like = filter.search ? `%${filter.search.replace(/[\\%_]/g, "\\$&")}%` : null;
    const status = filter.status ? { status: filter.status } : {}; // never put `undefined` in a where (TypeORM 1.x)
    const where = like
      ? [
          { ...status, name: ILike(like) },
          { ...status, email: ILike(like) },
        ]
      : status;
    return this.repo.find({ where, order: { createdAt: "ASC", id: "ASC" } });
  }

  countActive(): Promise<number> {
    return this.repo.countBy({ status: "active" });
  }

  async updateMember(id: string, patch: MemberPatch): Promise<User | null> {
    if (Object.keys(patch).length > 0) await this.repo.update({ id }, patch);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete({ id });
  }

  async touchLastSeen(id: string, at: Date): Promise<void> {
    await this.repo.update({ id }, { lastSeenAt: at });
  }

  create(data: NewUser): Promise<User> {
    return this.repo.save(this.repo.create(data));
  }

  findById(id: string): Promise<User | null> {
    return this.repo.findOneBy({ id });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.repo.findOneBy({ email });
  }

  async incrementFailedLogins(id: string): Promise<number> {
    // Single UPDATE … RETURNING so parallel wrong guesses can't skip the lock
    const result = await this.repo
      .createQueryBuilder()
      .update()
      .set({ failedLoginCount: () => "failed_login_count + 1" })
      .where("id = :id", { id })
      .returning(["failedLoginCount"])
      .execute();
    const row = (result.raw as Array<{ failed_login_count: number }>)[0];
    return row?.failed_login_count ?? 0;
  }

  async lock(id: string, until: Date): Promise<void> {
    await this.repo.update({ id }, { lockedUntil: until, failedLoginCount: 0 });
  }

  async recordSuccessfulLogin(id: string, at: Date): Promise<void> {
    await this.repo.update({ id }, { lastLoginAt: at, lastSeenAt: at, failedLoginCount: 0, lockedUntil: null });
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.repo.update({ id }, { passwordHash, failedLoginCount: 0, lockedUntil: null });
  }
}
