"use client";

import type { ReactNode } from "react";

type TabGridProps<T extends string> = {
  tabs: { id: T; label: ReactNode }[];
  value: T;
  onChange: (id: T) => void;
};

/** Segmented control; wraps to two rows when there are more than three tabs. */
export function TabGrid<T extends string>({ tabs, value, onChange }: TabGridProps<T>) {
  const gridClass =
    tabs.length === 2 ? "grid-cols-2" : tabs.length === 3 ? "grid-cols-3" : "grid-cols-2";

  return (
    <div className={`mb-5 grid gap-1 rounded-[1.25rem] surface-input p-1 ${gridClass}`} role="tablist">
      {tabs.map((tab) => {
        const active = value === tab.id;
        return (
          <button
            aria-selected={active}
            className={`min-h-10 rounded-2xl px-2 py-2 text-center text-sm font-semibold leading-tight ${
              active
                ? "bg-surface-elevated text-foreground shadow-[0_4px_14px_-6px_var(--shadow),inset_0_1px_0_rgb(255_255_255/0.06)]"
                : "text-muted hover:text-foreground"
            }`}
            key={tab.id}
            onClick={() => onChange(tab.id)}
            role="tab"
            type="button"
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
