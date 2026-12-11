import type { DataSource, Repository } from "typeorm";
import type { NewUser, User } from "../../domain/user/User";
import type { UserRepository } from "../../domain/user/UserRepository";
import { UserSchema } from "../database/schemas/UserSchema";

export class TypeOrmUserRepository implements UserRepository {
  private readonly repo: Repository<User>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(UserSchema);
  }

  count(): Promise<number> {
    return this.repo.count();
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
    await this.repo.update({ id }, { lastLoginAt: at, failedLoginCount: 0, lockedUntil: null });
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.repo.update({ id }, { passwordHash, failedLoginCount: 0, lockedUntil: null });
  }
}
