import { Accent } from "@/components/ui/Accent";
import { Logo } from "@/components/ui/Logo";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { cn } from "@/lib/cn";

/**
 * Left half of Figma "Admin · Sign in": brand headline + two floating mock cards.
 * The cards are decorative mini-UIs (like ServiceIllustration), so their numbers/฿ stay fixed.
 */
export function AuthBrandPanel({ t, className }: { t: Dictionary["auth"]["brand"]; className?: string }) {
  return (
    <aside className={cn("theme-dark relative isolate flex-col overflow-hidden bg-indigo-500 px-16 pt-14 pb-12", className)}>
      {/* lime glow + vertical guide lines */}
      <div
        aria-hidden
        className="absolute -bottom-[480px] -left-[200px] -z-10 size-[900px] rounded-full bg-[radial-gradient(closest-side,rgb(214_255_74/0.45),transparent)] opacity-60"
      />
      <div aria-hidden className="absolute inset-y-0 left-1/4 -z-10 w-px bg-white/8" />
      <div aria-hidden className="absolute inset-y-0 left-2/4 -z-10 w-px bg-white/8" />
      <div aria-hidden className="absolute inset-y-0 left-3/4 -z-10 w-px bg-white/8" />

      <Logo variant="ink" badge={t.admin} />

      {/* <p>, not <h1>: the form title is the page heading */}
      <p className="mt-26 max-w-[480px] text-h1 text-white">
        {t.titleLine1}
        <br />
        {t.titleBefore} <Accent tone="lime">{t.titleAccent}</Accent>
      </p>
      <p className="mt-14 max-w-[524px] text-body-l text-white/80">{t.subtitle}</p>

      <div aria-hidden className="relative mt-20 h-[280px] max-w-[540px]">
        <div className="absolute top-0 left-0 w-[300px] -rotate-3 animate-bob rounded-lg border border-ink-600 bg-ink-900 p-5 shadow-[0_24px_48px_rgb(0_0_0/0.4)]">
          <div className="flex items-center justify-between">
            <span className="text-mono-tag text-ink-400">{t.newLeads}</span>
            <span className="rounded-full bg-mint-500/16 px-2 py-0.5 text-label-s text-mint-500">+33%</span>
          </div>
          <p className="mt-1 font-display text-[56px] leading-[62px] font-semibold tracking-[-2px] text-paper-50">12</p>
          <svg viewBox="0 0 260 30" className="mt-2 w-full" fill="none">
            <path
              d="M0 24 L40 18 L80 24 L120 10 L160 18 L200 4 L260 10"
              className="stroke-lime-400"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="absolute top-[140px] left-[256px] w-[260px] rotate-4 animate-bob rounded-lg border border-ink-600 bg-ink-900 p-4 shadow-[0_24px_48px_rgb(0_0_0/0.4)] [animation-delay:-3s]">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-[10px] bg-indigo-500/25 text-mono-tag text-indigo-ink">FW</span>
            <span className="flex flex-col gap-0.5">
              <span className="text-label-s text-paper-50">{t.fastworkOrder}</span>
              <span className="text-body-s text-ink-400">{t.fastworkService} · ฿4,500</span>
            </span>
          </div>
          <span className="mt-4 inline-flex rounded-full bg-lime-400 px-3 py-1.5 text-label-s text-on-lime">
            {t.acceptBrief}
          </span>
        </div>
      </div>

      <p className="mt-auto text-body-s text-white/80">{t.copyright}</p>
    </aside>
  );
}
