import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * A client in the "Trusted by teams at" strip: the logo, or the name as text when there is none.
 * `unoptimized` — logos come from the storage CDN (any host).
 */
export function ClientLogo({
  name,
  logoUrl,
  className,
  imageClassName,
}: {
  name: string;
  logoUrl: string | null;
  className?: string;
  imageClassName?: string;
}) {
  if (logoUrl) {
    return (
      <span className={cn("relative block", className)}>
        <Image src={logoUrl} alt={name} fill sizes="160px" unoptimized className={cn("object-contain", imageClassName)} />
      </span>
    );
  }
  return (
    <span className={cn("block truncate font-display font-semibold tracking-[-0.03em]", className)}>{name}</span>
  );
}
