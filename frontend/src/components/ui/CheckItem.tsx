import type { ReactNode } from "react";
import { Pop } from "@/components/motion/Pop";
import { CheckIcon } from "./Icon";

/** Lime check bullet used in checklists. The tick pops in on enter, staggered 90ms by `index`. */
export function CheckItem({ children, index = 0 }: { children: ReactNode; index?: number }) {
  return (
    <li className="flex items-center gap-3 text-body-m text-white">
      <Pop delay={index * 90} className="grid size-6 shrink-0 place-items-center rounded-full bg-lime-400 text-ink-950">
        <CheckIcon size={13} strokeWidth={3} />
      </Pop>
      {children}
    </li>
  );
}
