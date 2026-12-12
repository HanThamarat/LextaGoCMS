import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Client } from "@/store/clients/types";
import { ClientLogo } from "./ClientLogo";

/** Static preview of the website's "Trusted by teams at" strip — visible clients only, in order. */
export function ClientStripPreview({ clients, t }: { clients: Client[]; t: Dictionary["admin"]["clients"] }) {
  const shown = clients.filter((c) => c.visible);
  return (
    <section aria-label={t.preview.title} className="flex flex-col gap-3">
      <h2 className="text-mono-tag text-ink-400">{t.preview.title}</h2>
      <div className="flex items-center gap-8 overflow-hidden rounded-lg border border-ink-700 bg-ink-950 px-6 py-5">
        <p className="hidden shrink-0 text-mono-tag text-ink-400 sm:block">{t.preview.label}</p>
        {shown.length === 0 ? (
          <p className="text-body-s text-ink-500">{t.preview.empty}</p>
        ) : (
          <ul className="flex min-w-0 items-center gap-9 overflow-hidden">
            {shown.map((c) => (
              <li key={c.id} className="shrink-0 text-ink-400/80 grayscale">
                <ClientLogo name={c.name} logoUrl={c.logoUrl} className="h-8 w-28 text-xl" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
