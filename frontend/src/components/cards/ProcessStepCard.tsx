import { cn } from "@/lib/cn";

/** Figma: Card/Process Step (4:607). `active` = highlighted by the scroll track. */
export function ProcessStepCard({
  number,
  title,
  description,
  details,
  active = true,
}: {
  number: string;
  title: string;
  description: string;
  details: { label: string; value: string }[];
  active?: boolean;
}) {
  return (
    <article
      className={cn(
        "group/step flex h-full flex-col gap-6 rounded-xl border bg-ink-900 p-8 transition-[opacity,border-color] duration-[450ms] ease-out-expo",
        active ? "border-ink-600 opacity-100" : "border-ink-700 opacity-40",
      )}
    >
      <span
        className={cn(
          "serif-accent text-[72px] leading-none transition-colors duration-[450ms]",
          active ? "text-lime-400" : "text-indigo-400",
        )}
      >
        {number}
      </span>
      <div className="flex flex-col gap-2">
        <h3 className="text-h3 text-paper-50">{title}</h3>
        <p className="text-body-m text-ink-300">{description}</p>
      </div>
      <dl className="mt-auto flex flex-col gap-2 rounded-md bg-ink-800 px-4 py-3.5">
        {details.map((d) => (
          <div key={d.label} className="flex items-center justify-between gap-4">
            <dt className="text-body-s text-ink-400">{d.label}</dt>
            <dd className="text-label-s text-paper-50">{d.value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
