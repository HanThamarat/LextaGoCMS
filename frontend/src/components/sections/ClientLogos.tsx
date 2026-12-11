import { clientLogos } from "@/data/home";
import { getDictionary } from "@/i18n/getDictionary";
import { Marquee } from "@/components/motion/Marquee";

/** Figma: 02 Client logos (4:729) */
export async function ClientLogos() {
  const t = (await getDictionary()).clients;
  return (
    <section aria-label={t.aria} className="border-y border-ink-700">
      <div className="mx-auto flex max-w-[1440px] items-center gap-10 py-10 lg:px-20">
        <p className="hidden shrink-0 text-mono-tag text-ink-400 md:block">{t.label}</p>
        <Marquee
          items={clientLogos}
          repeat={2}
          duration={40}
          className="[mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]"
          renderItem={(name) => (
            <span className="px-9 font-display text-2xl font-semibold tracking-[-0.03em] text-ink-400/80 grayscale transition-colors duration-200 hover:text-white">
              {name}
            </span>
          )}
        />
      </div>
    </section>
  );
}
