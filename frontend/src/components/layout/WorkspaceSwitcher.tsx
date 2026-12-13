"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { CheckCircleIcon, ChevronDownIcon, GridIcon } from "@/components/ui/Icon";
import { SelectMenu, type SelectOption } from "@/components/ui/SelectMenu";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { cn } from "@/lib/cn";
import { adminPaths } from "@/lib/site";

type Workspace = "cms" | "work";

const CHIP = {
  cms: "bg-indigo-500/20 text-indigo-ink",
  work: "bg-lime-400/20 text-lime-ink",
} as const;

function Chip({ workspace, size }: { workspace: Workspace; size: "sm" | "md" }) {
  const Icon = workspace === "cms" ? GridIcon : CheckCircleIcon;
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-md", CHIP[workspace], size === "md" ? "size-9 compact:size-7" : "size-7")}>
      <Icon size={size === "md" ? 18 : 15} />
    </span>
  );
}

/**
 * Sidebar workspace picker (Lextago CMS ⇄ Project workspace): a `SelectMenu` whose trigger shows the current
 * workspace's icon + name and whose rows carry icons and a one-line description. Choosing one navigates to its home.
 */
export function WorkspaceSwitcher({
  current,
  locale,
  t,
  onNavigate,
}: {
  current: Workspace;
  locale: Locale;
  t: Dictionary["admin"]["nav"]["workspaces"];
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const options: SelectOption<Workspace>[] = [
    { value: "cms", label: t.cms, hint: t.cmsHint, icon: <Chip workspace="cms" size="md" /> },
    { value: "work", label: t.work, hint: t.workHint, icon: <Chip workspace="work" size="md" /> },
  ];
  const go = (next: Workspace) => {
    if (next === current) return;
    router.push(next === "work" ? adminPaths.work(locale) : adminPaths.home(locale));
    onNavigate?.();
  };

  return (
    <SelectMenu
      value={current}
      onValueChange={go}
      options={options}
      aria-label={t.label}
      className="mx-4 mb-4 compact:mb-3"
      menuClassName="min-w-60"
      triggerClassName="flex w-full items-center gap-3 compact:gap-2.5 rounded-lg compact:rounded-md border border-ink-700 bg-ink-950 p-2 pr-3 transition-colors hover:border-ink-600 aria-expanded:border-indigo-500"
    >
      {(selected, open): ReactNode => (
        <>
          <Chip workspace={current} size="md" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-mono-tag text-ink-400">{t.label}</span>
            <span className="truncate text-label-m text-paper-50">{selected?.label}</span>
          </span>
          <ChevronDownIcon size={16} className={cn("shrink-0 text-ink-300 transition-transform duration-200", open && "rotate-180")} />
        </>
      )}
    </SelectMenu>
  );
}
