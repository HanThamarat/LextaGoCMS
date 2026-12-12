import { z } from "zod";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate } from "@/lib/format";
import { CLIENT_LIMITS as L } from "@/store/clients/types";

type V = Dictionary["admin"]["clients"]["validation"];

/** Client drawer form. Mirrors backend clientInput.ts limits. */
export const clientSchema = (v: V) => {
  const max = (n: number) => z.string().trim().max(n, { error: interpolate(v.tooLong, { max: n }) });
  return z.object({
    name: max(L.name).min(1, { error: v.nameRequired }),
    link: max(L.link),
    visible: z.boolean(),
  });
};
export type ClientFormValues = z.infer<ReturnType<typeof clientSchema>>;

/** Client-side logo check (the API re-checks the real file type). */
export function logoProblem(file: File, v: V): string | null {
  if (!["image/png", "image/jpeg"].includes(file.type)) return v.logoType;
  if (file.size > L.logoBytes) return v.logoSize;
  return null;
}
