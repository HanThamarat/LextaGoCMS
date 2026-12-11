import type { ServiceKind } from "@/data/home";
import { ServiceIllustration } from "./ServiceIllustration";

/** Figma: Card/Service (4:580) */
export function ServiceCard({
  index,
  kind,
  title,
  description,
  label,
}: {
  index: string;
  kind: ServiceKind;
  title: string;
  description: string;
  /** "Service" eyebrow word. */
  label: string;
}) {
  return (
    <article className="group/card flex h-full flex-col gap-5 rounded-xl border border-ink-700 bg-ink-900 p-3 pb-8 transition-[translate,border-color] duration-[450ms] ease-out-expo hover:-translate-y-1.5 hover:border-indigo-500">
      <ServiceIllustration service={kind} />
      <div className="flex flex-col gap-3 px-4">
        <p className="text-mono-tag text-lime-400">{index} — {label}</p>
        <h3 className="text-h3 text-paper-50">{title}</h3>
        <p className="text-body-m text-ink-300">{description}</p>
      </div>
    </article>
  );
}
