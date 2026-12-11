import { EntitySchema } from "typeorm";
import { USER_ROLES, USER_STATUSES, type User } from "../../../domain/user/User";

export const UserSchema = new EntitySchema<User>({
  name: "User",
  tableName: "users",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    name: { type: "varchar", length: 120 },
    email: { type: "varchar", length: 200, unique: true },
    passwordHash: { name: "password_hash", type: "varchar", length: 255 },
    role: { type: "enum", enum: USER_ROLES, enumName: "user_role", default: "viewer" },
    scope: { type: "text", array: true, nullable: true },
    status: { type: "enum", enum: USER_STATUSES, enumName: "user_status", default: "active" },
    failedLoginCount: { name: "failed_login_count", type: "integer", default: 0 },
    lockedUntil: { name: "locked_until", type: "timestamptz", nullable: true },
    lastLoginAt: { name: "last_login_at", type: "timestamptz", nullable: true },
    lastSeenAt: { name: "last_seen_at", type: "timestamptz", nullable: true },
    createdAt: { name: "created_at", type: "timestamptz", createDate: true },
    updatedAt: { name: "updated_at", type: "timestamptz", updateDate: true },
  },
});
