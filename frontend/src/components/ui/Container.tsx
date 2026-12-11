import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** 1280px content column with the 80px desktop gutter from Figma. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-20", className)} {...props} />;
}
