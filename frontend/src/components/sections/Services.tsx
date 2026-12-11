import { serviceKinds } from "@/data/home";
import { getDictionary } from "@/i18n/getDictionary";
import { ServiceCard } from "@/components/cards/ServiceCard";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** Figma: 03 Services (4:737) */
export async function Services() {
  const t = (await getDictionary()).services;
  return (
    <section id="services" className="scroll-mt-24 py-24 lg:py-[120px]">
      <Container className="flex flex-col gap-14">
        <Reveal>
          <SectionHeader
            eyebrow={t.eyebrow}
            title={t.title}
            accent={t.accent}
            subtitle={t.subtitle}
            action={
              <Button href="#quote" variant="ghost" size="md">
                {t.action}
              </Button>
            }
          />
        </Reveal>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {t.items.map((item, i) => (
            <Reveal key={serviceKinds[i]} delay={i * 80}>
              <ServiceCard
                index={String(i + 1).padStart(2, "0")}
                kind={serviceKinds[i]}
                label={t.label}
                {...item}
              />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
