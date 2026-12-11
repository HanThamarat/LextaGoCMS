import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { getDictionary } from "@/i18n/getDictionary";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminAuthLayout({ children }: { children: ReactNode }) {
  const { auth } = await getDictionary();
  return <AuthLayout t={auth.brand}>{children}</AuthLayout>;
}
