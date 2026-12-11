export const FASTWORK_URL = "https://fastwork.com/user/webdevelopments";
export const CONTACT_EMAIL = "hello@lextago.studio";

/** Admin routes (all under /[lang]). Keep in sync with `proxy.ts`. */
export const adminPaths = {
  home: (lang: string) => `/${lang}/admin`,
  projects: (lang: string) => `/${lang}/admin/projects`,
  settings: (lang: string) => `/${lang}/admin/settings`,
  signIn: (lang: string) => `/${lang}/admin/sign-in`,
  forgotPassword: (lang: string) => `/${lang}/admin/forgot-password`,
  resetPassword: (lang: string) => `/${lang}/admin/reset-password`,
};
/** Admin pages reachable without a session. */
export const PUBLIC_ADMIN_PAGES = ["sign-in", "forgot-password", "reset-password"];
/** Name of the backend's httpOnly session cookie (backend/src/presentation/http/auth/session.ts). */
export const SESSION_COOKIE = "lextago.sid";
