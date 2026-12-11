import type { ReactNode } from "react";
import { AuthBrandPanel } from "@/components/admin/AuthBrandPanel";
import { Logo } from "@/components/ui/Logo";
import type { Dictionary } from "@/i18n/dictionaries/en";

/** Figma: Admin · Sign in (11:6465) — indigo brand panel (lg+) + centred 420px form column. */
export function AuthLayout({ t, children }: { t: Dictionary["auth"]["brand"]; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-ink-950 lg:grid-cols-[4fr_5fr]">
      <AuthBrandPanel t={t} className="hidden lg:flex" />
      <main className="flex flex-col items-center justify-center px-6 py-16 sm:px-10">
        <div className="flex w-full max-w-[420px] flex-col gap-10">
          <Logo badge={t.admin} className="lg:hidden" />
          <div className="flex flex-col gap-6">{children}</div>
        </div>
      </main>
    </div>
  );
}
