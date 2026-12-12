import type { Metadata } from "next";
import { ClientsView } from "@/components/admin/ClientsView";
import { getDictionary } from "@/i18n/getDictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { admin } = await getDictionary();
  return { title: admin.meta.clients };
}

/** Admin · Clients — "Trusted by teams at" logos. */
export default async function AdminClientsPage() {
  const { admin } = await getDictionary();
  return <ClientsView t={admin} />;
}
