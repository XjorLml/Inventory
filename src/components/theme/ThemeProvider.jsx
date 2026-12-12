"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  THEME_STORAGE_KEY,
  applyResolvedTheme,
  readStoredTheme,
  resolveTheme,
} from "./theme";

const CHANGE_EVENT = "pantry-theme-change";
const DARK_QUERY = "(prefers-color-scheme: dark)";

const ThemeContext = createContext({
  theme: null,
  resolvedTheme: null,
  setTheme: () => {},
});

function subscribeToChoice(callback) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function subscribeToSystem(callback) {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

const prefersDark = () => window.matchMedia(DARK_QUERY).matches;
const onServer = () => null;

export function ThemeProvider({ children }) {
  // null until hydrated: the inline head script has already applied the
  // right class, so nothing needs to render differently on the server.
  const theme = useSyncExternalStore(subscribeToChoice, readStoredTheme, onServer);
  const systemDark = useSyncExternalStore(subscribeToSystem, prefersDark, onServer);
  const resolvedTheme = theme ? resolveTheme(theme, systemDark) : null;

  useEffect(() => {
    if (resolvedTheme) applyResolvedTheme(resolvedTheme);
  }, [resolvedTheme]);

  const setTheme = useCallback((next) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Private mode: the choice just won't persist
    }
    // A ?theme= preview override would otherwise keep winning over the choice
    const url = new URL(window.location.href);
    if (url.searchParams.has("theme")) {
      url.searchParams.delete("theme");
      window.history.replaceState(window.history.state, "", url);
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
