/**
 * Inlined in <head> (server) — compact density from the first paint on every signed-in admin screen
 * (everything under /admin except the auth pages), so a full reload never flashes the large UI.
 */
export const densityInitScript = `(function(){if(/\\/admin(?!\\/(sign-in|forgot-password|reset-password|accept-invite))(\\/|$)/.test(location.pathname))document.documentElement.dataset.density="compact"})()`;
