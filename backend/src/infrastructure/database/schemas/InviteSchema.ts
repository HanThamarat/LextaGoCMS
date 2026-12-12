import { EntitySchema } from "typeorm";
import type { Invite } from "../../../domain/team/Invite";
import { USER_ROLES } from "../../../domain/user/User";

export const InviteSchema = new EntitySchema<Invite>({
  name: "Invite",
  tableName: "invites",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    email: { type: "varchar", length: 200 },
    role: { type: "enum", enum: USER_ROLES, enumName: "user_role" },
    scope: { type: "text", array: true, nullable: true },
    tokenHash: { name: "token_hash", type: "char", length: 64, unique: true },
    locale: { type: "varchar", length: 5, default: "en" },
    invitedById: { name: "invited_by_id", type: "uuid", nullable: true },
    invitedByName: { name: "invited_by_name", type: "varchar", length: 120 },
    expiresAt: { name: "expires_at", type: "timestamptz" },
    acceptedAt: { name: "accepted_at", type: "timestamptz", nullable: true },
    revokedAt: { name: "revoked_at", type: "timestamptz", nullable: true },
    createdAt: { name: "created_at", type: "timestamptz", createDate: true },
  },
  indices: [{ name: "IDX_invites_email", columns: ["email"] }],
  foreignKeys: [{ target: "User", columnNames: ["invitedById"], referencedColumnNames: ["id"], onDelete: "SET NULL" }],
});
