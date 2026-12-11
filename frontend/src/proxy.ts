import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, hasLocale, LOCALE_COOKIE, locales, type Locale } from "@/i18n/config";
import { adminPaths, PUBLIC_ADMIN_PAGES, SESSION_COOKIE } from "@/lib/site";

/** Pick a locale: saved cookie → Accept-Language → default. */
function preferredLocale(request: NextRequest): Locale {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  if (saved && hasLocale(saved)) return saved;

  const header = request.headers.get("accept-language") ?? "";
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { lang: tag.toLowerCase().split("-")[0], q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  return ranked.find((r) => hasLocale(r.lang))?.lang as Locale | undefined ?? defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // No public landing page: "/" and "/{lang}" open the admin app (→ sign-in without a session)
  const root = locales.find((l) => pathname === `/${l}` || pathname === `/${l}/`);
  if (root) return redirectTo(request, adminPaths.home(root));
  const hasPrefix = locales.some((l) => pathname.startsWith(`/${l}/`));
  if (hasPrefix) return guardAdmin(request);

  const lang = preferredLocale(request);
  return redirectTo(request, pathname === "/" ? adminPaths.home(lang) : `/${lang}${pathname}`);
}

function redirectTo(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.redirect(url);
}

/**
 * Optimistic admin guard: no session cookie → sign-in (with ?next=). The cookie's validity is
 * checked by the API itself (AdminGuard → GET /api/auth/me), never here.
 */
function guardAdmin(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const match = pathname.match(/^\/([^/]+)\/admin(?:\/([^/]+))?/);
  if (!match) return;
  const [, lang, page = ""] = match;
  if (PUBLIC_ADMIN_PAGES.includes(page) || request.cookies.has(SESSION_COOKIE)) return;

  const url = request.nextUrl.clone();
  url.pathname = adminPaths.signIn(lang);
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, API routes and any file with an extension (images, icons…)
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
