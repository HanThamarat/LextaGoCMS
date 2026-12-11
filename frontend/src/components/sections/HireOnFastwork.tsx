import { fastworkPackages } from "@/data/home";
import { getDictionary, getLocale } from "@/i18n/getDictionary";
import { FASTWORK_URL } from "@/lib/site";
import { PackageCard } from "@/components/cards/PackageCard";
import { StatTile } from "@/components/cards/StatTile";
import { Reveal } from "@/components/motion/Reveal";
import { Accent } from "@/components/ui/Accent";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

/** Figma: 03b Hire on Fastwork (5:1099) */
export async function HireOnFastwork() {
  const [t, locale] = await Promise.all([getDictionary().then((d) => d.fastwork), getLocale()]);
  return (
    <section id="fastwork" className="scroll-mt-24 pb-24 lg:pb-[120px]">
      <Container>
        <Reveal className="flex flex-col gap-12 rounded-2xl border border-ink-700 bg-ink-900 p-6 sm:p-10 lg:p-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-5">
              <p className="flex w-fit items-center gap-2 rounded-full bg-mint-500/15 px-3 py-1.5 text-mono-tag text-mint-500">
                <span className="size-1.5 rounded-full bg-mint-500" />
                {t.badge}
              </p>
              <h2 className="text-h1 text-paper-50">
                {t.title} <Accent tone="lime">{t.accent}</Accent>
              </h2>
              <p className="text-body-m text-ink-300">
                {t.subtitle}
              </p>
            </div>
            <Button href={FASTWORK_URL} variant="accent" className="self-start lg:self-center">
              {t.cta}
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {t.stats.map((s) => (
              <StatTile key={s.label} {...s} />
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {t.packages.map((p, i) => (
              <Reveal key={p.title} delay={i * 80}>
                <PackageCard
                  {...p}
                  {...fastworkPackages[i]}
                  href={FASTWORK_URL}
                  locale={locale}
                  labels={{ mostBooked: t.mostBooked, from: t.from, book: t.book, billedIn: t.billedIn }}
                />
              </Reveal>
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
