/** Theme preference: "system" follows the OS; "light" / "dark" are explicit. Stored per browser. */
export type ThemePreference = "system" | "light" | "dark";

export const THEME_STORAGE_KEY = "lextago-cms:theme";
export const THEME_CHANGE_EVENT = "lextago:theme-change";

/** Inlined in <head> — resolves the preference to `data-theme` before first paint (no flash). */
export const themeInitScript = `(function(){try{var p=localStorage.getItem("${THEME_STORAGE_KEY}");var d=document.documentElement;var l=p==="light"||(p!=="dark"&&matchMedia("(prefers-color-scheme: light)").matches);d.dataset.theme=l?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}})()`;

export function readPreference(): ThemePreference {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

export function applyPreference(pref: ThemePreference) {
  const light = pref === "light" || (pref === "system" && matchMedia("(prefers-color-scheme: light)").matches);
  document.documentElement.dataset.theme = light ? "light" : "dark";
}

export function savePreference(pref: ThemePreference) {
  try {
    if (pref === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {}
  applyPreference(pref);
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}
