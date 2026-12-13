import { contactLinks, navHrefs, socialLinks } from "@/data/home";
import { getDictionary } from "@/i18n/getDictionary";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";

type FooterLink = { label: string; href: string; highlight?: boolean };

export async function Footer() {
  const dict = await getDictionary();
  const t = dict.footer;
  const columns: { title: string; links: FooterLink[] }[] = [
    { title: t.menu, links: dict.nav.links.slice(0, 4).map((label, i) => ({ label, href: navHrefs[i] })) },
    {
      title: t.contact,
      links: [
        contactLinks.email,
        contactLinks.phone,
        { label: t.location, href: contactLinks.map },
        { ...contactLinks.fastwork, highlight: true },
      ],
    },
    { title: t.social, links: socialLinks },
  ];

  return (
    <footer className="pb-12">
      <Container>
        <div className="grid gap-12 border-t border-ink-600 pt-12 md:grid-cols-[1.6fr_1fr_1.5fr_0.6fr]">
          <div className="flex flex-col gap-4">
            <Logo size="lg" tagline />
            <p className="max-w-[260px] text-body-s text-ink-300">{t.tagline}</p>
          </div>
          {columns.map((col) => (
            <div key={col.title} className="flex flex-col gap-4">
              <p className="text-mono-tag text-ink-300">{col.title}</p>
              <ul className="flex flex-col gap-3">
                {col.links.map((link) => {
                  const external = /^https?:\/\//.test(link.href);
                  return (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className={cn(
                          "text-body-s transition-colors hover:text-paper-50",
                          link.highlight ? "text-lime-ink" : "text-ink-400",
                        )}
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-20 text-body-s text-ink-400">© 2026 {t.rights}</p>
      </Container>
    </footer>
  );
}
