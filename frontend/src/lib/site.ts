export const FASTWORK_URL = "https://fastwork.com/user/webdevelopments";
export const CONTACT_EMAIL = "hello@lextago.com";

/** Admin routes (all under /[lang]). Keep in sync with `proxy.ts`. */
export const adminPaths = {
  home: (lang: string) => `/${lang}/admin`,
  leads: (lang: string) => `/${lang}/admin/leads`,
  projects: (lang: string) => `/${lang}/admin/projects`,
  work: (lang: string) => `/${lang}/admin/work`,
  workCalendar: (lang: string) => `/${lang}/admin/work/calendar`,
  workProject: (lang: string, id: string) => `/${lang}/admin/work/${id}`,
  workProjectCalendar: (lang: string, id: string) => `/${lang}/admin/work/${id}/calendar`,
  clients: (lang: string) => `/${lang}/admin/clients`,
  blog: (lang: string) => `/${lang}/admin/blog`,
  blogPost: (lang: string, id: string) => `/${lang}/admin/blog/${id}`,
  team: (lang: string) => `/${lang}/admin/team`,
  settings: (lang: string) => `/${lang}/admin/settings`,
  signIn: (lang: string) => `/${lang}/admin/sign-in`,
  forgotPassword: (lang: string) => `/${lang}/admin/forgot-password`,
  resetPassword: (lang: string) => `/${lang}/admin/reset-password`,
  acceptInvite: (lang: string) => `/${lang}/admin/accept-invite`,
};
/** Admin pages reachable without a session. */
export const PUBLIC_ADMIN_PAGES = ["sign-in", "forgot-password", "reset-password", "accept-invite"];
/** Name of the backend's httpOnly session cookie (backend/src/presentation/http/auth/session.ts). */
export const SESSION_COOKIE = "lextago.sid";
/** Host shown in the blog "Search preview" (the public site, when it exists). */
export const SITE_HOST = "lextago.studio";
