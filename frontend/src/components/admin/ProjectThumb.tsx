import Image from "next/image";
import { accentCover } from "@/data/admin";
import { cn } from "@/lib/cn";
import type { ProjectAccent } from "@/store/projects/types";

/**
 * Project cover: uploaded image (R2 / uploads) or the accent gradient fallback.
 * `unoptimized` — covers come from the storage CDN (any host) and are already web-sized.
 */
export function ProjectThumb({
  coverUrl,
  accent,
  className,
  sizes = "64px",
}: {
  coverUrl: string | null;
  accent: ProjectAccent;
  className?: string;
  sizes?: string;
}) {
  return (
    <span className={cn("relative block overflow-hidden", !coverUrl && accentCover[accent], className)}>
      {coverUrl && <Image src={coverUrl} alt="" fill sizes={sizes} unoptimized className="object-cover" />}
    </span>
  );
}
