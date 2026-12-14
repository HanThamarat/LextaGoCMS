import Link from "next/link";
import { navHrefs } from "@/data/home";
import { getDictionary, getLocale } from "@/i18n/getDictionary";
import { Button } from "@/components/ui/Button";
import { MenuIcon } from "@/components/ui/Icon";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { Logo } from "@/components/ui/Logo";

/** Figma: Navbar (4:561) — floating glass pill, slides down on load. */
export async function Navbar() {
  const [t, locale] = await Promise.all([getDictionary().then((d) => d.nav), getLocale()]);
  const links = t.links.map((label, i) => ({ label, href: navHrefs[i] }));
  return (
    <header className="fixed inset-x-0 top-4 z-50 px-3 sm:top-6 sm:px-8 lg:px-20 motion-safe:animate-[slide-down_800ms_var(--ease-out-expo)_both]">
      <nav
        aria-label="Main"
        className="relative mx-auto flex h-[72px] max-w-[1280px] items-center justify-between rounded-full border border-ink-700 bg-ink-900/72 py-3.5 pr-3.5 pl-6 backdrop-blur-xl"
      >
        <Link href={`/${locale}`} aria-label={t.home}>
          <Logo />
        </Link>

        <ul className="hidden items-center gap-9 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="text-label-m text-ink-300 transition-colors hover:text-paper-50">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <LanguageSwitcher locale={locale} label={t.language} />
          <Button href="#quote" size="md" className="hidden sm:inline-flex">
            {t.getStarted}
          </Button>

          {/* Mobile menu — no JS needed */}
          <details className="group lg:hidden">
            <summary
              aria-label={t.openMenu}
              className="grid size-11 cursor-pointer list-none place-items-center rounded-full border border-ink-600 text-paper-50 [&::-webkit-details-marker]:hidden"
            >
              <MenuIcon size={20} />
            </summary>
            <div className="absolute inset-x-0 top-[calc(100%+8px)] flex w-full flex-col gap-1 rounded-lg border border-ink-700 bg-ink-900 p-3 shadow-2xl">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="rounded-md px-3 py-2.5 text-label-m text-ink-300 hover:bg-ink-800 hover:text-paper-50"
                >
                  {link.label}
                </a>
              ))}
              <Button href="#quote" size="md" className="mt-2 justify-between">
                {t.getStarted}
              </Button>
            </div>
          </details>
        </div>
      </nav>
    </header>
  );
}
