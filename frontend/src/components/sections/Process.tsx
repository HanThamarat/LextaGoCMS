import { getDictionary } from "@/i18n/getDictionary";
import { ProcessTrack } from "@/components/motion/ProcessTrack";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** Figma: 06 Process (4:885) — pinned scroll sequence on desktop. */
export async function Process() {
  const t = (await getDictionary()).process;
  return (
    <section id="process" className="scroll-mt-24">
      <ProcessTrack
        steps={t.steps}
        header={
          <Reveal>
            <SectionHeader eyebrow={t.eyebrow} title={t.title} accent={t.accent} />
          </Reveal>
        }
      />
    </section>
  );
}
