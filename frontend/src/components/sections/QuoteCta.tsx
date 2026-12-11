import { getDictionary } from "@/i18n/getDictionary";
import { Reveal } from "@/components/motion/Reveal";
import { CheckItem } from "@/components/ui/CheckItem";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { BriefForm } from "./BriefForm";

/** Figma: 07 Quote CTA (4:937) */
export async function QuoteCta() {
  const t = (await getDictionary()).quote;
  return (
    <section id="quote" className="scroll-mt-24 pb-24 lg:pb-[120px]">
      <Container>
        <Reveal y={0} scale={0.94} radius={[80, 40]} className="grid gap-12 rounded-2xl bg-indigo-500 p-6 sm:p-10 lg:grid-cols-[1fr_520px] lg:p-16">
          <div className="flex flex-col gap-7 lg:pt-5">
            <Eyebrow>{t.eyebrow}</Eyebrow>
            <h2 className="max-w-[568px] text-h1 text-white">{t.title}</h2>
            <ul className="flex flex-col gap-3.5">
              {t.checklist.map((item, i) => (
                <CheckItem key={item} index={i}>{item}</CheckItem>
              ))}
            </ul>
          </div>
          <BriefForm t={t.form} />
        </Reveal>
      </Container>
    </section>
  );
}
