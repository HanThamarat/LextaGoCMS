import { ACTIVITY_PAGE, type TeamActivity, type TeamActivityRepository } from "../../domain/team/TeamActivity";

/** Activity log tab, newest first, paged with `limit` / `offset`. */
export class ListActivity {
  constructor(private readonly activity: TeamActivityRepository) {}

  async execute(query: { limit?: unknown; offset?: unknown } = {}): Promise<{ items: TeamActivity[]; total: number }> {
    const limit = Math.min(Math.max(Math.trunc(Number(query.limit)) || ACTIVITY_PAGE.default, 1), ACTIVITY_PAGE.max);
    const offset = Math.max(Math.trunc(Number(query.offset)) || 0, 0);
    return this.activity.list(limit, offset);
  }
}
