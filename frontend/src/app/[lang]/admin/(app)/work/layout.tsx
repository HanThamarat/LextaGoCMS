import type { ReactNode } from "react";
import { DensityMarker } from "@/components/admin/work/DensityMarker";

/** Project workspace: compact density for every screen under /work. */
export default function WorkLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <DensityMarker />
      {children}
    </>
  );
}
