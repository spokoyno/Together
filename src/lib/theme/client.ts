"use client";

import type { ColorPalette, ThemeMode } from "@/lib/theme/constants";
import {
  DEFAULT_COLOR_PALETTE,
  DEFAULT_THEME_MODE,
  MODE_COOKIE_NAME,
  MODE_STORAGE_KEY,
  isThemeMode,
  THEME_COOKIE_NAME,
  THEME_STORAGE_KEY,
  isColorPalette,
  normalizeColorPalette,
  themeCookieValue,
} from "@/lib/theme/constants";

export function applyThemeToDocument(palette: ColorPalette) {
  document.documentElement.dataset.theme = palette;
}

export function resolveEffectiveMode(mode: ThemeMode): "light" | "dark" {
  if (mode !== "system") {
    return mode;
  }
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function applyModeToDocument(mode: ThemeMode) {
  document.documentElement.dataset.mode = resolveEffectiveMode(mode);
}

export function persistModeLocally(mode: ThemeMode) {
  localStorage.setItem(MODE_STORAGE_KEY, mode);
  document.cookie = `${MODE_COOKIE_NAME}=${mode}; path=/; max-age=31536000; SameSite=Lax`;
  applyModeToDocument(mode);
}

export function resolveClientMode(): ThemeMode {
  const stored = localStorage.getItem(MODE_STORAGE_KEY);
  return isThemeMode(stored) ? stored : DEFAULT_THEME_MODE;
}

export function persistThemeLocally(palette: ColorPalette) {
  localStorage.setItem(THEME_STORAGE_KEY, palette);
  document.cookie = themeCookieValue(palette);
  applyThemeToDocument(palette);
}

export function readThemeFromDocument(): ColorPalette | null {
  const fromDom = document.documentElement.dataset.theme;
  return isColorPalette(fromDom) ? fromDom : null;
}

export function readThemeFromStorage(): ColorPalette | null {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  return isColorPalette(stored) ? stored : null;
}

export function readThemeFromCookie(): ColorPalette | null {
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${THEME_COOKIE_NAME}=(pink|blue|purple|emerald|amber)(?:;|$)`),
  );
  return isColorPalette(match?.[1]) ? match[1] : null;
}

export function resolveClientTheme(): ColorPalette {
  return normalizeColorPalette(
    readThemeFromDocument() ?? readThemeFromStorage() ?? readThemeFromCookie() ?? DEFAULT_COLOR_PALETTE,
  );
}
