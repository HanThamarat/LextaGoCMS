"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Spinner } from "@/components/ui/Spinner";
import type { Locale } from "@/i18n/config";
import { toApiError } from "@/lib/api/errors";
import { adminPaths } from "@/lib/site";
import { useMeQuery } from "@/store/auth/authApi";

/**
 * Wraps every signed-in admin page. `proxy.ts` already bounces visitors without a cookie;
 * this confirms the session with GET /api/auth/me (cookie may be expired or revoked).
 * `children` are always rendered (hidden until confirmed) — Next's instant-navigation validation
 * requires layouts to render their segment. Real protection is the API: every admin endpoint is guarded.
 */
export function AdminGuard({ locale, checking, children }: { locale: Locale; checking: string; children: ReactNode }) {
  const router = useRouter();
  const { isSuccess, error } = useMeQuery();
  const unauthenticated = error ? toApiError(error).status === 401 : false;

  useEffect(() => {
    if (!unauthenticated) return;
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    router.replace(`${adminPaths.signIn(locale)}?next=${next}`);
  }, [unauthenticated, locale, router]);

  return (
    <>
      {!isSuccess && (
        <div className="grid min-h-dvh place-items-center bg-ink-950">
          <span className="flex items-center gap-3 text-label-m text-ink-300">
            <Spinner className="text-indigo-ink" />
            {checking}
          </span>
        </div>
      )}
      <div hidden={!isSuccess}>{children}</div>
    </>
  );
}
