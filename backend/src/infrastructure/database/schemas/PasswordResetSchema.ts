import { EntitySchema } from "typeorm";
import type { PasswordReset } from "../../../domain/auth/PasswordReset";

export const PasswordResetSchema = new EntitySchema<PasswordReset>({
  name: "PasswordReset",
  tableName: "password_resets",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    userId: { name: "user_id", type: "uuid" },
    tokenHash: { name: "token_hash", type: "char", length: 64, unique: true },
    expiresAt: { name: "expires_at", type: "timestamptz" },
    usedAt: { name: "used_at", type: "timestamptz", nullable: true },
    createdAt: { name: "created_at", type: "timestamptz", createDate: true },
  },
  indices: [{ name: "IDX_password_resets_user_id", columns: ["userId"] }],
  foreignKeys: [{ target: "User", columnNames: ["userId"], referencedColumnNames: ["id"], onDelete: "CASCADE" }],
});
