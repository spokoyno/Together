"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  applyModeToDocument,
  applyThemeToDocument,
  persistModeLocally,
  persistThemeLocally,
  resolveClientMode,
  resolveClientTheme,
} from "@/lib/theme/client";
import {
  DEFAULT_COLOR_PALETTE,
  DEFAULT_THEME_MODE,
  type ColorPalette,
  type ThemeMode,
  normalizeColorPalette,
} from "@/lib/theme/constants";
import { saveThemePreference } from "@/lib/profile/theme";

type ThemeContextValue = {
  palette: ColorPalette;
  setPalette: (palette: ColorPalette) => void;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readPalette(initialPalette?: ColorPalette | null): ColorPalette {
  if (typeof window === "undefined") {
    return normalizeColorPalette(initialPalette ?? DEFAULT_COLOR_PALETTE);
  }

  return resolveClientTheme();
}

function readMode(initialMode?: ThemeMode | null): ThemeMode {
  if (typeof window === "undefined") {
    return initialMode ?? DEFAULT_THEME_MODE;
  }

  return resolveClientMode();
}

export function ThemeProvider({
  children,
  initialPalette,
  initialMode,
}: {
  children: ReactNode;
  initialPalette?: ColorPalette | null;
  initialMode?: ThemeMode | null;
}) {
  const [palette, setPaletteState] = useState<ColorPalette>(() => readPalette(initialPalette));
  const [mode, setModeState] = useState<ThemeMode>(() => readMode(initialMode));

  const setPalette = useCallback((next: ColorPalette) => {
    const normalized = normalizeColorPalette(next);
    setPaletteState(normalized);
    persistThemeLocally(normalized);
    void saveThemePreference(normalized);
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    persistModeLocally(next);
  }, []);

  // In "system" mode follow the device when it switches between light and dark.
  useEffect(() => {
    if (mode !== "system") {
      return;
    }
    const query = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => applyModeToDocument("system");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [mode]);

  const value = useMemo(
    () => ({ palette, setPalette, mode, setMode }),
    [palette, setPalette, mode, setMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}

export { applyThemeToDocument as applyTheme };
