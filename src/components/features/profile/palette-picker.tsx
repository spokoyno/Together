"use client";

import { useTheme } from "@/components/providers/theme-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { Monitor, Moon, Sun } from "lucide-react";
import { TabGrid } from "@/components/ui/tab-grid";
import {
  COLOR_PALETTES,
  PALETTE_LABELS,
  type ThemeMode,
} from "@/lib/theme/constants";

const MODE_ICONS = { system: Monitor, light: Sun, dark: Moon } as const;

export function PalettePicker() {
  const { palette, setPalette, mode, setMode } = useTheme();
  const { t } = useLanguage();

  return (
    <div className="rounded-3xl surface-panel p-5">
      <p className="font-semibold">{t("themeModeTitle")}</p>
      <div className="mt-3">
        <TabGrid<ThemeMode>
          onChange={setMode}
          tabs={(["system", "light", "dark"] as const).map((id) => {
            const Icon = MODE_ICONS[id];
            return {
              id,
              label: (
                <span className="inline-flex items-center justify-center gap-1.5">
                  <Icon aria-hidden className="size-4" />
                  {t(id === "system" ? "themeModeSystem" : id === "light" ? "themeModeLight" : "themeModeDark")}
                </span>
              ),
            };
          })}
          value={mode}
        />
      </div>
      <p className="font-semibold">{t("profileColorPalette")}</p>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {COLOR_PALETTES.map((id) => (
          <button
            aria-label={PALETTE_LABELS[id]}
            aria-pressed={palette === id}
            className={`flex flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 transition-colors ${
              palette === id ? "bg-accent-soft ring-2 ring-accent" : "surface-input"
            }`}
            key={id}
            onClick={() => setPalette(id)}
            type="button"
          >
            {/* data-theme scopes that palette's variables to the swatch, so it shows the real colours. */}
            <span
              className="size-7 rounded-full ring-2 ring-white/10 [background:radial-gradient(circle_at_30%_30%,var(--accent),var(--accent-fill)_70%)]"
              data-theme={id}
            />
            <span className="text-[10px] font-medium leading-tight text-muted">
              {PALETTE_LABELS[id]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
