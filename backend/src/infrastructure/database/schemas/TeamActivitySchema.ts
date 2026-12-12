import { EntitySchema } from "typeorm";
import type { TeamActivity } from "../../../domain/team/TeamActivity";

export const TeamActivitySchema = new EntitySchema<TeamActivity>({
  name: "TeamActivity",
  tableName: "team_activity",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    actorId: { name: "actor_id", type: "uuid", nullable: true },
    actorName: { name: "actor_name", type: "varchar", length: 120 },
    action: { type: "varchar", length: 40 },
    targetEmail: { name: "target_email", type: "varchar", length: 200, nullable: true },
    targetName: { name: "target_name", type: "varchar", length: 120, nullable: true },
    meta: { type: "jsonb", nullable: true },
    createdAt: { name: "created_at", type: "timestamptz", createDate: true },
  },
  indices: [{ name: "IDX_team_activity_created_at", columns: ["createdAt"] }],
  foreignKeys: [{ target: "User", columnNames: ["actorId"], referencedColumnNames: ["id"], onDelete: "SET NULL" }],
});
