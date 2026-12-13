import { getDictionary } from "@/i18n/getDictionary";
import { Marquee } from "@/components/motion/Marquee";
import { ScrollVelocity } from "@/components/motion/ScrollVelocity";

/**
 * Figma: 05 Marquee band (4:860) — two rotated tracks moving in opposite directions;
 * speed and skew react to scroll velocity.
 */
export async function MarqueeBand() {
  const marqueeItems = (await getDictionary()).marquee;
  const item = (label: string) => (
    <span className="px-10 font-display text-[28px] font-semibold tracking-[-0.03em] sm:text-[40px]">{label}</span>
  );
  const star = <span className="font-display text-2xl sm:text-[28px]">✦</span>;

  return (
    <section aria-hidden className="relative h-[200px] overflow-hidden sm:h-[260px]">
      <div className="absolute inset-x-[-10%] top-[110px] rotate-2">
        <ScrollVelocity>
        <Marquee
          items={marqueeItems}
          repeat={3}
          duration={45}
          reverse
          pauseOnHover={false}
          className="bg-indigo-500 py-5 text-white sm:py-6"
          renderItem={item}
          separator={star}
        />
        </ScrollVelocity>
      </div>
      <div className="absolute inset-x-[-10%] top-10 -rotate-3">
        <ScrollVelocity>
        <Marquee
          items={marqueeItems}
          repeat={3}
          duration={40}
          pauseOnHover={false}
          className="bg-lime-400 py-5 text-on-lime sm:py-6"
          renderItem={item}
          separator={star}
        />
        </ScrollVelocity>
      </div>
    </section>
  );
}
