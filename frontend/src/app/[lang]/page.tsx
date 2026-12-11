import { redirect } from "next/navigation";
import { getLocale } from "@/i18n/getDictionary";
import { adminPaths } from "@/lib/site";

/**
 * No public landing page — the site root is the admin app. `proxy.ts` already redirects here;
 * this is the fallback. Without a session the admin guard sends the visitor to sign-in.
 */
export default async function RootPage() {
  redirect(adminPaths.home(await getLocale()));
}
