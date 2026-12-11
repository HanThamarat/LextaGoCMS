import { testimonialAuthor } from "@/data/home";
import { getDictionary } from "@/i18n/getDictionary";
import { Reveal } from "@/components/motion/Reveal";
import { ScrollWords } from "@/components/motion/ScrollWords";
import { Container } from "@/components/ui/Container";

/** Figma: 08 Testimonial (4:981) */
export async function Testimonial() {
  const t = (await getDictionary()).testimonial;
  return (
    <section aria-label={t.aria} className="py-24 lg:py-[120px]">
      <Container>
        <Reveal as="figure" className="mx-auto flex max-w-[1220px] flex-col items-center gap-8 text-center">
          <span aria-hidden className="serif-accent h-16 text-[160px] leading-[0.9] text-lime-400">
            “
          </span>
          <blockquote>
            <ScrollWords text={t.quote} className="text-h2 text-paper-50" />
          </blockquote>
          <figcaption className="flex items-center gap-4 text-left">
            <span aria-hidden className="size-[52px] rounded-full bg-gradient-to-r from-indigo-500 to-lime-400" />
            <span className="flex flex-col">
              <span className="text-label-m text-paper-50">{testimonialAuthor}</span>
              <span className="text-body-s text-ink-300">{t.role}</span>
            </span>
          </figcaption>
        </Reveal>
      </Container>
    </section>
  );
}
