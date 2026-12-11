import { projectAccents } from "@/data/home";
import { getDictionary } from "@/i18n/getDictionary";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { Reveal } from "@/components/motion/Reveal";
import { ViewCaseCursor } from "@/components/motion/ViewCaseCursor";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** Figma: 04 Work (4:780) */
export async function Work() {
  const t = (await getDictionary()).work;
  return (
    <section id="work" className="scroll-mt-24 py-24 lg:py-[120px]">
      <Container className="flex flex-col gap-14">
        <Reveal>
          <SectionHeader
            eyebrow={t.eyebrow}
            title={t.title}
            accent={t.accent}
            action={
              <Button href="#quote" variant="ghost" size="md">
                {t.action}
              </Button>
            }
          />
        </Reveal>
        <ViewCaseCursor label={t.viewCase} className="grid gap-x-6 gap-y-14 md:grid-cols-2">
          {t.items.map((p, i) => (
            <Reveal key={p.title} delay={(i % 2) * 80}>
              <ProjectCard {...p} accent={projectAccents[i]} viewCaseLabel={t.viewCase} />
            </Reveal>
          ))}
        </ViewCaseCursor>
      </Container>
    </section>
  );
}
