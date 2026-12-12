/**
 * Switches the app to the compact density (smaller type, tighter controls — see `compact:` in globals.css) for as
 * long as it is on the page. Pure CSS (`html:has(…)`), so it works on the first paint and for portalled menus / dialogs.
 */
export function DensityMarker() {
  return <span hidden data-density-marker="compact" />;
}
