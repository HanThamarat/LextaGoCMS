import { getDictionary, getLocale } from "@/i18n/getDictionary";
import { formatPrices } from "@/lib/format";
import { Reveal } from "@/components/motion/Reveal";
import { Accordion } from "@/components/ui/Accordion";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";

/** Figma: 09 FAQ (4:990) */
export async function Faq() {
  const [t, locale] = await Promise.all([getDictionary().then((d) => d.faq), getLocale()]);
  return (
    <section id="faq" className="scroll-mt-24 py-24 lg:py-[120px]">
      <Container className="grid gap-12 lg:grid-cols-[400px_1fr] lg:gap-20">
        <Reveal className="flex flex-col gap-4">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h2 className="text-h1 text-paper-50">{t.title}</h2>
          <p className="text-body-m text-ink-300">{t.subtitle}</p>
        </Reveal>
        <Reveal delay={80}>
          <Accordion items={t.items.map((f) => ({ title: f.question, content: formatPrices(f.answer, locale) }))} defaultOpen={0} />
        </Reveal>
      </Container>
    </section>
  );
}
