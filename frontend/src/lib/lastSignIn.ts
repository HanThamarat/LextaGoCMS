/**
 * Remembers the first name of the last admin who signed in on this browser, for
 * "Welcome back, Han" on the sign-in page (Figma). Not sensitive — just a greeting.
 */
const KEY = "lextago.admin.lastName";
const listeners = new Set<() => void>();

export const lastSignIn = {
  get: (): string | null => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set: (fullName: string) => {
    try {
      localStorage.setItem(KEY, fullName.trim().split(/\s+/)[0] ?? fullName);
      listeners.forEach((l) => l());
    } catch {
      /* private mode — greeting just stays generic */
    }
  },
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

/** Only same-origin admin paths are allowed as a post-sign-in redirect (no open redirects). */
export function safeNextPath(lang: string): string | null {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith(`/${lang}/admin`) && !next.startsWith("//") ? next : null;
}
