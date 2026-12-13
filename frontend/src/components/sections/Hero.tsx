import type { ReactNode } from "react";
import { getDictionary } from "@/i18n/getDictionary";
import { FASTWORK_URL } from "@/lib/site";
import { cn } from "@/lib/cn";
import { HeroHeadline } from "@/components/motion/HeroHeadline";
import { PointerParallax } from "@/components/motion/PointerParallax";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import { ShowcaseStrip } from "./ShowcaseStrip";

/** Figma: 01 Hero (4:648) */
export async function Hero() {
  const t = (await getDictionary()).hero;
  return (
    <section className="relative overflow-hidden bg-ink-950 pt-40 pb-16 sm:pt-[170px]">
      {/* glow + grid lines */}
      <PointerParallax shift={48} className="pointer-events-none absolute top-[-420px] left-1/2 -ml-[600px]">
        <div
          aria-hidden
          className="h-[900px] w-[1200px] bg-[radial-gradient(closest-side,rgb(92_74_255/0.55),transparent)]"
        />
      </PointerParallax>
      <div aria-hidden className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1440px] justify-evenly">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className="w-px bg-ink-700/60" />
        ))}
      </div>

      <div className="relative mx-auto flex max-w-[1200px] flex-col items-center px-5 text-center">
        <p className="flex items-center gap-2.5 rounded-full border border-ink-600 bg-ink-900 py-2 pr-4 pl-3 text-label-s text-ink-300">
          <span className="relative size-2.5 rounded-full bg-mint-500">
            <span className="absolute inset-0 animate-pulse-dot rounded-full bg-mint-500" />
          </span>
          {t.pill}
        </p>

        <HeroHeadline line1={t.line1} before={t.before} accent={t.accent} after={t.after} />

        <p className="mt-7 max-w-[780px] text-body-l text-ink-300">{t.subtitle}</p>

        <ul className="mt-7 flex flex-wrap justify-center gap-3">
          {t.tags.map((tag) => (
            <li key={tag}>
              <Tag>{tag}</Tag>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap justify-center gap-4">
          <Button href="#quote">{t.ctaPrimary}</Button>
          <Button href={FASTWORK_URL} variant="secondary">
            {t.ctaFastwork}
          </Button>
        </div>
      </div>

      {/* floating cards (desktop) */}
      <FloatCard className="top-[620px] left-[3.5%] w-[250px] rotate-6 border-ink-600 bg-ink-900 [animation-delay:-2s]">
        <p className="font-mono text-xs tracking-[0.06em] text-ink-300">REVENUE&nbsp;&nbsp;+38%</p>
        <svg viewBox="0 0 200 60" fill="none" className="mt-8 w-full">
          <path
            d="M2 58 L40 38 L80 42 L118 8 L158 14 L198 -20"
            stroke="#d6ff4a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>
      </FloatCard>
      <FloatCard className="top-[470px] right-[3%] w-[220px] -rotate-8 border-lime-400 bg-lime-400 text-on-lime">
        <p className="font-mono text-xs tracking-[0.06em]">STATUS</p>
        <p className="mt-3 font-display text-[28px] leading-9 tracking-[-0.04em]">Shipped ✓</p>
      </FloatCard>
      <FloatCard className="top-[690px] right-[4%] w-[200px] rotate-5 border-indigo-500 bg-indigo-500 [animation-delay:-4s]">
        <pre className="py-2 font-mono text-sm text-white">{`<Lextago\n  go={true} />`}</pre>
      </FloatCard>

      <ShowcaseStrip />
    </section>
  );
}

function FloatCard({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      aria-hidden
      className={cn("absolute hidden rounded-lg border p-5 shadow-[0_30px_60px_rgb(0_0_0/0.45)] xl:block", className)}
    >
      <PointerParallax tilt={10}>
        <div className="motion-safe:animate-bob">{children}</div>
      </PointerParallax>
    </div>
  );
}
