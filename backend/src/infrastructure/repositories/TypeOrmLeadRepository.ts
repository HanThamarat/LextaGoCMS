import type { DataSource, FindOptionsWhere, Repository } from "typeorm";
import { LEAD_SOURCES, type Lead, type LeadPatch, type LeadSource, type LeadStage, type NewLead } from "../../domain/lead/Lead";
import type { LeadFilter, LeadRepository } from "../../domain/lead/LeadRepository";
import type { DayRange } from "../../domain/shared/DayRange";
import { LeadSchema } from "../database/schemas/LeadSchema";

export class TypeOrmLeadRepository implements LeadRepository {
  private readonly repo: Repository<Lead>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(LeadSchema);
  }

  create(data: NewLead): Promise<Lead> {
    return this.repo.save(this.repo.create(data));
  }

  findById(id: string): Promise<Lead | null> {
    return this.repo.findOneBy({ id });
  }

  findMany(filter: LeadFilter = {}): Promise<Lead[]> {
    // TypeORM 1.x rejects `undefined` in where, so add only the filters that are set
    const where: FindOptionsWhere<Lead> = {};
    if (filter.source) where.source = filter.source;
    if (filter.stage) where.stage = filter.stage;
    return this.repo.find({
      where,
      order: { position: "ASC", createdAt: "DESC" },
    });
  }

  async update(id: string, patch: LeadPatch): Promise<Lead | null> {
    if (Object.keys(patch).length) {
      const { affected } = await this.repo.update({ id }, patch);
      if (!affected) return null;
    }
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const { affected } = await this.repo.delete({ id });
    return !!affected;
  }

  async findIdsByStage(stage: LeadStage): Promise<string[]> {
    const rows = await this.repo.find({
      select: { id: true },
      where: { stage },
      order: { position: "ASC", createdAt: "DESC" },
    });
    return rows.map((r) => r.id);
  }

  async placeInStage(stage: LeadStage, ids: string[]): Promise<void> {
    await this.repo.manager.transaction(async (m) => {
      const repo = m.getRepository(LeadSchema);
      for (const [position, id] of ids.entries()) await repo.update({ id }, { stage, position });
    });
  }

  findRecent(limit: number): Promise<Lead[]> {
    return this.repo.find({ order: { createdAt: "DESC" }, take: limit });
  }

  countByStage(stage: LeadStage): Promise<number> {
    return this.repo.countBy({ stage });
  }

  countCreated(range: DayRange): Promise<number> {
    return this.inRange(range).getCount();
  }

  async countBySource(range: DayRange): Promise<Record<LeadSource, number>> {
    const rows = await this.inRange(range)
      .select("l.source", "source")
      .addSelect("COUNT(*)::int", "count")
      .groupBy("l.source")
      .getRawMany<{ source: LeadSource; count: number }>();
    const out = Object.fromEntries(LEAD_SOURCES.map((s) => [s, 0])) as Record<LeadSource, number>;
    for (const row of rows) out[row.source] = Number(row.count);
    return out;
  }

  async dailyCounts(range: DayRange): Promise<Array<{ day: string; count: number }>> {
    const rows: Array<{ day: string; count: number }> = await this.repo.query(
      `SELECT to_char(d, 'YYYY-MM-DD') AS day, COUNT(l.id)::int AS count
         FROM generate_series($1::date, $2::date, interval '1 day') AS d
         LEFT JOIN leads l ON (l.created_at AT TIME ZONE $3)::date = d::date
        GROUP BY d
        ORDER BY d`,
      [range.from, range.to, range.timeZone],
    );
    return rows.map((r) => ({ day: r.day, count: Number(r.count) }));
  }

  /** Leads created between local midnight of `from` and the end of `to`, in `timeZone`. */
  private inRange({ from, to, timeZone }: DayRange) {
    return this.repo
      .createQueryBuilder("l")
      .where("l.created_at >= (:from::date)::timestamp AT TIME ZONE :tz", { from, tz: timeZone })
      .andWhere("l.created_at < (:to::date + 1)::timestamp AT TIME ZONE :tz", { to });
  }
}
