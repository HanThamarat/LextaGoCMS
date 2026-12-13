import { AdminTopbar } from "@/components/layout/AdminTopbar";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { Panel } from "./Panel";
import { NotificationSettings } from "./NotificationSettings";
import { ThemeSettings } from "./ThemeSettings";

/** Admin · Settings — personal preferences. Language lives here (moved out of the sidebar). */
export function SettingsView({ locale, t }: { locale: Locale; t: Dictionary["admin"] }) {
  const s = t.settings;
  return (
    <>
      <AdminTopbar title={s.title} subtitle={s.subtitle} />
      <main className="flex flex-col gap-6 p-5 lg:p-8">
        <Panel title={s.language.title} className="max-w-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-sm text-body-s text-ink-300">{s.language.body}</p>
            <LanguageSwitcher locale={locale} label={t.nav.language} />
          </div>
        </Panel>
        <Panel title={s.appearance.title} className="max-w-xl">
          <div className="flex flex-col gap-4">
            <p className="max-w-sm text-body-s text-ink-300">{s.appearance.body}</p>
            <ThemeSettings labels={s.appearance} />
          </div>
        </Panel>
        <NotificationSettings t={t} />
      </main>
    </>
  );
}
