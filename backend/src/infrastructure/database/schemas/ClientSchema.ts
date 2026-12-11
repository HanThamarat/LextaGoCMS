import { EntitySchema } from "typeorm";
import { CLIENT_LIMITS, type Client } from "../../../domain/client/Client";

/** Persistence mapping for the domain Client. */
export const ClientSchema = new EntitySchema<Client>({
  name: "Client",
  tableName: "clients",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    name: { type: "varchar", length: CLIENT_LIMITS.name },
    link: { type: "varchar", length: CLIENT_LIMITS.link, nullable: true },
    logoUrl: { name: "logo_url", type: "varchar", length: 300, nullable: true },
    visible: { type: "boolean", default: true },
    sortOrder: { name: "sort_order", type: "integer", default: 0 },
    createdAt: { name: "created_at", type: "timestamptz", createDate: true },
    updatedAt: { name: "updated_at", type: "timestamptz", updateDate: true },
  },
  indices: [{ name: "IDX_clients_sort_order", columns: ["sortOrder"] }],
});
