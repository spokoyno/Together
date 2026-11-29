"use client";

import Link from "next/link";
import { ChevronDown, ChevronUp, Eye, EyeOff, Settings2 } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { ModalSheet } from "@/components/ui/modal-sheet";
import { PANEL_DESC_KEYS, PANEL_LABEL_KEYS } from "@/lib/i18n/panel-keys";
import type { DashboardPanelPreference } from "@/lib/hub/panels";
import {
  DASHBOARD_PANELS,
  normalizeDashboardPreferences,
  resolveDashboardPanels,
} from "@/lib/hub/panels";
import { saveDashboardPanels } from "@/lib/profile/actions";

/** Icon colour per panel tone, written out so Tailwind keeps the classes. */
/** Icon colour per panel tone (light shade at night, deep shade on paper), written out for Tailwind. */
const TONE_ICON: Record<string, string> = {
  sky: "text-sky-300 light:text-sky-700",
  purple: "text-purple-300 light:text-purple-700",
  slate: "text-slate-300 light:text-slate-700",
  yellow: "text-yellow-200 light:text-yellow-800",
  red: "text-red-300 light:text-red-700",
  emerald: "text-emerald-300 light:text-emerald-700",
  amber: "text-amber-200 light:text-amber-800",
  pink: "text-pink-300 light:text-pink-700",
  lime: "text-lime-200 light:text-lime-800",
  fuchsia: "text-fuchsia-300 light:text-fuchsia-700",
  orange: "text-orange-300 light:text-orange-700",
  indigo: "text-indigo-300 light:text-indigo-700",
  violet: "text-violet-300 light:text-violet-700",
  rose: "text-rose-300 light:text-rose-700",
  cyan: "text-cyan-200 light:text-cyan-800",
  teal: "text-teal-200 light:text-teal-800",
  blue: "text-blue-300 light:text-blue-700",
};

/** The user's first sections (their own order) get full tiles; the rest are a quick list. */
const FEATURED_COUNT = 4;

function toneName(tone: string) {
  return tone.match(/from-([a-z]+)-/)?.[1] ?? "rose";
}

type DashboardPanelsProps = {
  preferences: DashboardPanelPreference[];
};

export function DashboardPanels({ preferences }: DashboardPanelsProps) {
  const { t } = useLanguage();
  const panels = useMemo(() => resolveDashboardPanels(preferences), [preferences]);
  const [showEditor, setShowEditor] = useState(false);
  const [draft, setDraft] = useState(normalizeDashboardPreferences(preferences));
  const [isPending, startTransition] = useTransition();

  function movePanel(id: string, direction: -1 | 1) {
    setDraft((current) => {
      const index = current.findIndex((item) => item.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) {
        return current;
      }
      const copy = [...current];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, item);
      return copy;
    });
  }

  function togglePanel(id: string) {
    setDraft((current) =>
      current.map((item) => (item.id === id ? { ...item, visible: !item.visible } : item)),
    );
  }

  function savePreferences() {
    startTransition(async () => {
      await saveDashboardPanels(draft);
      setShowEditor(false);
    });
  }

  return (
    <section className="mt-7">
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <h2 className="font-display text-xl font-semibold">{t("dashboardSections")}</h2>
        <button
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-muted hover:text-foreground"
          onClick={() => {
            setDraft(normalizeDashboardPreferences(preferences));
            setShowEditor(true);
          }}
          type="button"
        >
          <Settings2 aria-hidden className="size-3.5" />
          {t("dashboardCustomize")}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {panels.slice(0, FEATURED_COUNT).map((panel) => {
          const Icon = panel.icon;
          const tone = toneName(panel.tone);
          return (
            <Link
              className="dashboard-panel-card relative flex min-h-[7.5rem] flex-col justify-between overflow-hidden rounded-[1.5rem] p-3.5"
              href={panel.href}
              key={panel.id}
            >
              <div
                className={`relative grid size-10 place-items-center rounded-2xl bg-gradient-to-br ring-1 ring-white/5 ${panel.tone} ${TONE_ICON[tone] ?? "text-accent"}`}
              >
                <Icon aria-hidden className="size-5" strokeWidth={1.9} />
              </div>
              <div className="relative mt-3 min-w-0">
                <p className="truncate text-[0.95rem] font-semibold leading-snug">
                  {t(PANEL_LABEL_KEYS[panel.id])}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs text-muted">{t(PANEL_DESC_KEYS[panel.id])}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {panels.length > FEATURED_COUNT ? (
        <ul className="mt-2.5 grid grid-cols-2 gap-x-2.5 overflow-hidden rounded-[1.5rem] surface-panel px-1.5 py-1.5">
          {panels.slice(FEATURED_COUNT).map((panel) => {
            const Icon = panel.icon;
            const tone = toneName(panel.tone);
            return (
              <li key={panel.id}>
                <Link
                  className="flex min-h-11 items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm font-medium hover:bg-input-bg"
                  href={panel.href}
                >
                  <Icon aria-hidden className={`size-4 shrink-0 ${TONE_ICON[tone] ?? "text-accent"}`} />
                  <span className="truncate">{t(PANEL_LABEL_KEYS[panel.id])}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}

      <ModalSheet onClose={() => setShowEditor(false)} open={showEditor}>
        <p className="font-display text-xl font-semibold">{t("dashboardPanelsTitle")}</p>
        <p className="mt-1 text-sm text-muted">{t("dashboardPanelsHint")}</p>
        <ul className="mt-4 space-y-1.5">
          {draft.map((item, index) => {
            const panel = DASHBOARD_PANELS.find((entry) => entry.id === item.id);
            if (!panel) {
              return null;
            }
            const Icon = panel.icon;
            const tone = toneName(panel.tone);
            return (
              <li
                className={`flex items-center gap-2 rounded-2xl surface-input py-1.5 pl-2 pr-1.5 transition-opacity ${
                  item.visible ? "" : "opacity-50"
                }`}
                key={item.id}
              >
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${panel.tone} ${TONE_ICON[tone] ?? "text-accent"}`}
                >
                  <Icon aria-hidden className="size-4" />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">
                  {t(PANEL_LABEL_KEYS[panel.id])}
                </span>
                <button
                  aria-label={t(PANEL_LABEL_KEYS[panel.id])}
                  aria-pressed={item.visible}
                  className="grid size-9 place-items-center rounded-xl text-muted hover:text-foreground"
                  onClick={() => togglePanel(item.id)}
                  type="button"
                >
                  {item.visible ? <Eye aria-hidden className="size-4" /> : <EyeOff aria-hidden className="size-4" />}
                </button>
                <button
                  aria-label="↑"
                  className="grid size-9 place-items-center rounded-xl text-muted disabled:opacity-30"
                  disabled={index === 0}
                  onClick={() => movePanel(item.id, -1)}
                  type="button"
                >
                  <ChevronUp aria-hidden className="size-4" />
                </button>
                <button
                  aria-label="↓"
                  className="grid size-9 place-items-center rounded-xl text-muted disabled:opacity-30"
                  disabled={index === draft.length - 1}
                  onClick={() => movePanel(item.id, 1)}
                  type="button"
                >
                  <ChevronDown aria-hidden className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
        <div className="sticky bottom-0 -mx-5 -mb-5 mt-4 grid grid-cols-2 gap-2 bg-gradient-to-t from-surface via-surface to-transparent px-5 pb-5 pt-3">
          <button
            className="min-h-12 rounded-2xl surface-input font-semibold"
            onClick={() => setShowEditor(false)}
            type="button"
          >
            {t("commonCancel")}
          </button>
          <button
            className="btn-primary min-h-12 rounded-2xl font-semibold"
            disabled={isPending}
            onClick={savePreferences}
            type="button"
          >
            {t("commonSave")}
          </button>
        </div>
      </ModalSheet>
    </section>
  );
}
