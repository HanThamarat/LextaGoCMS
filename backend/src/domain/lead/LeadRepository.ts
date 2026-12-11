import type { DayRange } from "../shared/DayRange";
import type { Lead, LeadSource, LeadStage, NewLead } from "./Lead";

export interface LeadFilter {
  source?: LeadSource;
  stage?: LeadStage;
}

/** Port — implemented in infrastructure (TypeORM). Use cases depend only on this. */
export interface LeadRepository {
  create(data: NewLead): Promise<Lead>;
  findById(id: string): Promise<Lead | null>;
  findMany(filter?: LeadFilter): Promise<Lead[]>;
  updateStage(id: string, stage: LeadStage): Promise<Lead | null>;

  // Dashboard stats
  /** Newest first. */
  findRecent(limit: number): Promise<Lead[]>;
  countCreated(range: DayRange): Promise<number>;
  countBySource(range: DayRange): Promise<Record<LeadSource, number>>;
  /** One entry per day in the range (zeros included), oldest first. */
  dailyCounts(range: DayRange): Promise<Array<{ day: string; count: number }>>;
  countByStage(stage: LeadStage): Promise<number>;
}
