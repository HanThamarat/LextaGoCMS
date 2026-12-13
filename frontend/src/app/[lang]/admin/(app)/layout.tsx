import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DensityMarker } from "@/components/admin/work/DensityMarker";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminShell } from "@/components/layout/AdminShell";
import { getDictionary, getLocale } from "@/i18n/getDictionary";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Every signed-in admin screen: session check → sidebar shell (Figma 5:1180) → page. */
export default async function AdminAppLayout({ children }: { children: ReactNode }) {
  const [{ auth, admin }, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <AdminGuard locale={locale} checking={auth.session.checking}>
      <DensityMarker />
      <AdminShell locale={locale} t={admin.nav} roles={auth.roles}>
        {children}
      </AdminShell>
    </AdminGuard>
  );
}
