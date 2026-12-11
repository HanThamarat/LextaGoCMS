import type { DataSource } from "typeorm";
import type { SessionRevoker } from "../../domain/auth/SessionRevoker";

/** Deletes express-session rows whose passport user is this id (see AddAuth migration). */
export class PgSessionRevoker implements SessionRevoker {
  constructor(private readonly dataSource: DataSource) {}

  async revokeAllForUser(userId: string): Promise<void> {
    await this.dataSource.query(`DELETE FROM "sessions" WHERE "sess"->'passport'->>'user' = $1`, [userId]);
  }
}
