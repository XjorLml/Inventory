export const THEME_STORAGE_KEY = "pantry-theme";
export const THEMES = ["light", "dark", "system"];

// Browser chrome colours (match --background in globals.css)
export const THEME_COLORS = { light: "#fbf7f0", dark: "#0e1626" };

// Runs in <head> before first paint so the page never flashes the wrong
// theme. A ?theme= query parameter wins (handy for previews), then the
// saved choice, then the system setting.
export const themeScript = `(function(){try{var q=new URLSearchParams(location.search).get('theme');var t=(q==='light'||q==='dark'||q==='system')?q:(localStorage.getItem('${THEME_STORAGE_KEY}')||'system');var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

export function readStoredTheme() {
  try {
    const fromQuery = new URLSearchParams(window.location.search).get("theme");
    if (THEMES.includes(fromQuery)) return fromQuery;
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return THEMES.includes(saved) ? saved : "system";
  } catch {
    return "system";
  }
}

export function resolveTheme(theme, prefersDark) {
  return theme === "system" ? (prefersDark ? "dark" : "light") : theme;
}

export function applyResolvedTheme(resolved) {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", THEME_COLORS[resolved]));
}
