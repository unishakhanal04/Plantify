"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { createLocalStore } from "../lib/local-store";

interface ThemeContextType {
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const themeStore = createLocalStore<boolean>(
  "plantify-dark-mode",
  false,
  (value): value is boolean => typeof value === "boolean"
);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const darkMode = useSyncExternalStore(themeStore.subscribe, themeStore.getSnapshot, themeStore.getServerSnapshot);

  useEffect(() => {
    // Read the store directly: the first render still holds the server value.
    document.documentElement.classList.toggle("dark", themeStore.getSnapshot());
  }, [darkMode]);

  const value = useMemo(() => ({ darkMode, toggleDarkMode: () => themeStore.set(!darkMode) }), [darkMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");
  return context;
}
