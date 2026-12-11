import { getDictionary } from "@/i18n/getDictionary";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal } from "@/components/motion/Reveal";
import { WaveText } from "@/components/motion/WaveText";
import { Accent } from "@/components/ui/Accent";
import { Button } from "@/components/ui/Button";

/** Figma: 10 Final CTA (4:1023, top half) */
export async function FinalCta() {
  const t = (await getDictionary()).finalCta;
  return (
    <section className="px-5 pt-24 pb-24 lg:pt-[120px]">
      <Reveal className="flex flex-col items-center gap-10 text-center">
        <h2 className="text-display-xl text-paper-50">
          {t.title} <Accent tone="lime" className="text-[1.07em]">
            <WaveText text={t.accent} />
          </Accent>
        </h2>
        <Magnetic>
          <Button href="#quote">{t.cta}</Button>
        </Magnetic>
      </Reveal>
    </section>
  );
}
