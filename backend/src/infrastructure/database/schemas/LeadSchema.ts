import { EntitySchema } from "typeorm";
import { LEAD_SOURCES, LEAD_STAGES, type Lead } from "../../../domain/lead/Lead";

/** Persistence mapping for the domain Lead (keeps decorators out of the domain). */
export const LeadSchema = new EntitySchema<Lead>({
  name: "Lead",
  tableName: "leads",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    name: { type: "varchar", length: 120 },
    email: { type: "varchar", length: 200 },
    scope: { type: "text" },
    source: { type: "enum", enum: LEAD_SOURCES, enumName: "lead_source", default: "website" },
    stage: { type: "enum", enum: LEAD_STAGES, enumName: "lead_stage", default: "new" },
    budget: { type: "integer", nullable: true },
    notes: { type: "text", nullable: true },
    position: { type: "integer", default: 0 },
    createdAt: { name: "created_at", type: "timestamptz", createDate: true },
    updatedAt: { name: "updated_at", type: "timestamptz", updateDate: true },
  },
  indices: [
    { name: "IDX_leads_stage_position", columns: ["stage", "position"] },
    { name: "IDX_leads_created_at", columns: ["createdAt"] },
  ],
});
