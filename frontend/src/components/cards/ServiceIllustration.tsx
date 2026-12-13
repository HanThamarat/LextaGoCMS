import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { ServiceKind } from "@/data/home";

/** Figma: Illustration/Service (7:5366) — Service: Web App | Business System | Mobile & UX/UI */
export function ServiceIllustration({ service, className }: { service: ServiceKind; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative aspect-[376/240] w-full overflow-hidden rounded-lg transition-transform duration-[800ms] ease-out-expo group-hover/card:scale-[1.03]",
        className,
      )}
    >
      {service === "web-app" && <WebApp />}
      {service === "business-system" && <BusinessSystem />}
      {service === "mobile" && <Mobile />}
    </div>
  );
}

function Bar({ className }: { className?: string }) {
  return <span className={cn("block h-1 rounded-full", className)} />;
}

function WebApp() {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(160deg,#5b4bff_0%,#2a1f8f_45%,#12151f_100%)]">
      {/* horizontal scanlines */}
      <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0_23px,rgb(255_255_255/0.06)_23px_24px)]" />
      <div className="absolute top-[12%] left-[10%] h-[82%] w-[81%] overflow-hidden rounded-t-md border border-ink-600 bg-ink-900">
        <div className="flex items-center gap-1 px-2.5 py-2">
          <span className="size-1.5 rounded-full bg-coral-500" />
          <span className="size-1.5 rounded-full bg-amber-500" />
          <span className="size-1.5 rounded-full bg-mint-500" />
          <span className="mx-auto rounded-full bg-ink-800 px-6 py-0.5 font-mono text-[7px] text-ink-300">
            app.lextago.studio
          </span>
        </div>
        <div className="flex h-full">
          <div className="flex w-[17%] flex-col gap-2 bg-indigo-500 px-3 pt-3">
            <Bar className="w-full bg-white" />
            {[0, 1, 2, 3].map((i) => (
              <Bar key={i} className="w-3/4 bg-white/50" />
            ))}
          </div>
          <div className="flex-1 p-3">
            <div className="grid grid-cols-3 gap-2">
              <Kpi value="+38%" lime />
              <Kpi value="4.8K" />
              <Kpi value="12" />
            </div>
            <div className="relative mt-2.5 h-[78px] rounded-md border border-ink-700 bg-ink-950/60">
              <svg viewBox="0 0 220 70" className="absolute inset-0 size-full" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="wa-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#7f72ff" stopOpacity="0.5" />
                    <stop offset="1" stopColor="#7f72ff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M4 60 C40 50 60 58 90 46 S140 30 160 34 S200 14 216 8 V70 H4Z" fill="url(#wa-fill)" />
                <path
                  d="M4 60 C40 50 60 58 90 46 S140 30 160 34 S200 14 216 8"
                  stroke="#a9a1ff"
                  strokeWidth="2"
                  fill="none"
                  pathLength={1}
                  className="[stroke-dasharray:1] group-hover/card:animate-[draw_1.2s_var(--ease-out-expo)]"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <span className="absolute right-[7%] bottom-[7%] rounded-full bg-lime-400 px-3.5 py-1.5 text-[11px] font-semibold text-on-lime shadow-lg transition-transform duration-[450ms] ease-out-expo group-hover/card:scale-110">
        ✓ Deployed
      </span>
    </div>
  );
}

function Kpi({ value, lime = false }: { value: string; lime?: boolean }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1.5 rounded-md px-2 py-1.5",
        lime ? "bg-lime-400 text-on-lime" : "border border-ink-700 text-paper-50",
      )}
    >
      <span className="font-display text-[12px] leading-none font-semibold">{value}</span>
      <Bar className={cn("w-2/3", lime ? "bg-ink-950/50" : "bg-ink-600")} />
    </div>
  );
}

function Module({
  icon,
  label,
  iconClass,
  barClass,
  className,
}: {
  icon: ReactNode;
  label: string;
  iconClass: string;
  barClass: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "absolute flex w-[27%] flex-col gap-2 rounded-md border border-ink-600 bg-ink-950 p-2.5 transition-transform duration-[800ms] ease-out-expo",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span className={cn("grid size-5 place-items-center rounded-[5px] text-[10px]", iconClass)}>{icon}</span>
        <span className="text-[11px] font-semibold text-paper-50">{label}</span>
      </div>
      <span className="block h-1 rounded-full bg-ink-700">
        <span className={cn("block h-1 rounded-full", barClass)} />
      </span>
    </div>
  );
}

function BusinessSystem() {
  return (
    <div className="absolute inset-0 bg-ink-800 bg-[radial-gradient(rgb(255_255_255/0.08)_1px,transparent_1px)] [background-size:18px_18px]">
      <svg viewBox="0 0 376 240" className="absolute inset-0 size-full" fill="none">
        <path
          d="M108 62 C140 62 150 90 165 105 M268 62 C236 62 226 90 212 105 M188 160 V180"
          stroke="#7f72ff"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          className="animate-[dash_2s_linear_infinite]"
        />
      </svg>
      <Module
        icon="◎"
        label="CRM"
        iconClass="bg-indigo-500 text-white"
        barClass="w-1/2 bg-indigo-500"
        className="top-[13%] left-[7%] group-hover/card:-translate-y-1"
      />
      <Module
        icon="▦"
        label="Stock"
        iconClass="bg-lime-400 text-on-lime"
        barClass="w-1/2 bg-lime-400"
        className="top-[13%] right-[7%] group-hover/card:translate-y-1"
      />
      <Module
        icon="฿"
        label="Invoice"
        iconClass="bg-coral-500 text-white"
        barClass="w-1/2 bg-coral-500"
        className="bottom-[4%] left-[37%] group-hover/card:-translate-y-1"
      />
      {/* database */}
      <div className="absolute top-[38%] left-1/2 w-[19%] -translate-x-1/2">
        <div className="relative h-[60px]">
          <div className="absolute inset-x-0 top-[7px] bottom-[7px] bg-indigo-500" />
          <div className="absolute inset-x-0 bottom-0 h-[16px] rounded-[50%] bg-indigo-500" />
          <div className="absolute inset-x-0 top-[22px] h-[16px] rounded-[50%] bg-indigo-400/70" />
          <div className="absolute inset-x-0 top-0 h-[16px] rounded-[50%] bg-indigo-300" />
        </div>
      </div>
      {/* table */}
      <div className="absolute bottom-[10%] left-[7%] grid w-[24%] grid-cols-3 gap-1.5 rounded-md border border-ink-600 bg-ink-950 p-2">
        <Bar className="bg-amber-500" />
        <Bar className="bg-indigo-400" />
        <Bar className="bg-mint-500" />
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className="h-2.5 rounded-[3px] bg-ink-700" />
        ))}
      </div>
      <span className="absolute right-[6%] bottom-[16%] flex items-center gap-1.5 rounded-full bg-mint-500/15 px-2.5 py-1 text-[10px] font-medium text-mint-500">
        <span className="size-1.5 rounded-full bg-mint-500" />
        Synced live
      </span>
    </div>
  );
}

function Mobile() {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(135deg,#d6ff4a_0%,#c8f135_100%)]">
      {/* design frame */}
      <div className="absolute top-[11%] left-[7.5%] h-[73%] w-[52%] rounded-md bg-white shadow-xl">
        <div className="rounded-t-md bg-paper-100 px-2.5 py-1.5 font-mono text-[8px] text-ink-500">Frame · Home</div>
        <svg viewBox="0 0 160 90" className="absolute top-[18%] left-[5%] w-[70%]" fill="none">
          <rect x="2" y="2" width="118" height="72" stroke="#5b4bff" strokeWidth="1" />
          <path
            d="M2 48 C20 0 70 0 84 40 S118 30 120 22"
            stroke="#07080c"
            strokeWidth="2.2"
            pathLength={1}
            className="[stroke-dasharray:1] group-hover/card:animate-[draw_1.2s_var(--ease-out-expo)]"
          />
          {[
            [2, 2],
            [120, 2],
            [2, 74],
            [120, 74],
          ].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x - 3} y={y - 3} width="6" height="6" fill="white" stroke="#5b4bff" />
          ))}
          <circle cx="84" cy="40" r="3" fill="white" stroke="#07080c" />
          <circle cx="114" cy="12" r="3" fill="#5b4bff" />
        </svg>
        <div className="absolute bottom-[10%] left-[8%] flex gap-1.5">
          {["bg-indigo-500", "bg-lime-400", "bg-coral-500", "bg-ink-950"].map((c) => (
            <span key={c} className={cn("size-3.5 rounded-full", c)} />
          ))}
        </div>
        <span className="absolute right-[6%] bottom-[12%] rounded-full bg-indigo-500 px-2.5 py-0.5 text-[10px] font-semibold text-white transition-transform duration-[800ms] ease-out-expo group-hover/card:-translate-x-3">
          Han
        </span>
      </div>
      {/* phone */}
      <div className="absolute top-[9%] right-[8.5%] h-[85%] w-[29%] rotate-6 rounded-[22px] bg-ink-950 p-2 shadow-2xl transition-transform duration-[800ms] ease-out-expo group-hover/card:rotate-0">
        <div className="mx-auto mb-1.5 h-1.5 w-8 rounded-full bg-ink-800" />
        <p className="px-1 text-[8px] font-semibold text-paper-50">Hi, Somchai 👋</p>
        <div className="mt-1.5 rounded-lg bg-indigo-500 p-2">
          <p className="font-display text-[13px] leading-none font-semibold text-white">฿2,450</p>
          <Bar className="mt-1.5 w-3/4 bg-white/60" />
          <Bar className="mt-1 w-1/3 bg-lime-400" />
        </div>
        {["bg-lime-400", "bg-coral-500"].map((c) => (
          <div key={c} className="mt-1.5 flex items-center gap-1.5 rounded-md bg-ink-800 p-1.5">
            <span className={cn("size-2.5 rounded-full", c)} />
            <Bar className="flex-1 bg-ink-500" />
          </div>
        ))}
      </div>
    </div>
  );
}
