"use client";

import { Check, Plus, ShoppingBag } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { TabGrid } from "@/components/ui/tab-grid";
import type { HubShoppingNote } from "@/components/features/hub/types";
import { addShoppingNote, closeShoppingNote } from "@/lib/hub/extended-actions";
import { formatDateLocalized } from "@/lib/dates";

type ShoppingPanelProps = {
  notes: HubShoppingNote[];
};

/** Shared shopping checklist: type and press Enter to add, tap the circle when it's bought. */
export function ShoppingPanel({ notes }: ShoppingPanelProps) {
  const [draft, setDraft] = useState("");
  const [view, setView] = useState<"open" | "closed">("open");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const { locale, t } = useLanguage();
  const [checkedIds, markChecked] = useOptimistic<Set<string>, string>(
    new Set(),
    (current, id) => new Set(current).add(id),
  );

  const openNotes = notes.filter((note) => note.status === "open");
  const closedNotes = notes.filter((note) => note.status === "closed");
  const visible = view === "open" ? openNotes : closedNotes;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) {
      return;
    }
    setError("");
    startTransition(async () => {
      const result = await addShoppingNote(text);
      if (!result.ok) {
        setError(result.error ?? t("hubErrorAdd"));
        return;
      }
      setDraft("");
    });
  }

  function close(id: string) {
    startTransition(async () => {
      markChecked(id);
      await closeShoppingNote(id);
    });
  }

  return (
    <>
      <TabGrid
        onChange={setView}
        tabs={[
          { id: "open", label: `${t("hubActiveTab")}${openNotes.length ? ` · ${openNotes.length}` : ""}` },
          { id: "closed", label: t("hubCompletedTab") },
        ]}
        value={view}
      />

      {view === "open" ? (
        <form className="mb-4 flex items-center gap-2 rounded-[1.4rem] surface-panel p-1.5 pl-4" onSubmit={submit}>
          <ShoppingBag aria-hidden className="size-4 shrink-0 text-muted" />
          <input
            aria-label={t("hubShoppingPlaceholder")}
            className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] outline-none placeholder:text-muted"
            maxLength={500}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={t("hubShoppingPlaceholder")}
            value={draft}
          />
          <button
            aria-label={t("hubShoppingStick")}
            className="btn-primary grid size-10 shrink-0 place-items-center rounded-2xl"
            disabled={isPending || !draft.trim()}
            type="submit"
          >
            <Plus aria-hidden className="size-5" />
          </button>
        </form>
      ) : null}

      {error ? <p className="mb-3 alert-error rounded-xl px-3 py-2 text-sm">{error}</p> : null}

      {visible.length ? (
        <ul className="overflow-hidden rounded-[1.6rem] surface-panel">
          {visible.map((note, index) => {
            const done = note.status === "closed" || checkedIds.has(note.id);
            return (
              <li
                className={`flex items-start gap-3 px-4 py-3.5 ${index > 0 ? "border-t border-border/70" : ""}`}
                key={note.id}
              >
                <button
                  aria-label={t("hubShoppingClose")}
                  aria-pressed={done}
                  className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors ${
                    done
                      ? "border-success-text bg-success-text text-background"
                      : "border-muted/60 hover:border-accent"
                  }`}
                  disabled={done || isPending}
                  onClick={() => close(note.id)}
                  type="button"
                >
                  {done ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : null}
                </button>
                <div className="min-w-0 flex-1">
                  <p
                    className={`whitespace-pre-wrap break-words text-[15px] leading-6 transition-colors ${
                      done ? "text-muted line-through decoration-muted/60" : ""
                    }`}
                  >
                    {note.body}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {note.status === "closed" && note.closed_by_name
                      ? t("hubBoughtBy", {
                          name: note.closed_by_name,
                          date: formatDateLocalized(
                            locale,
                            note.closed_at?.slice(0, 10) ?? note.created_at.slice(0, 10),
                          ),
                        })
                      : formatDateLocalized(locale, note.created_at.slice(0, 10))}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          description={view === "open" ? t("hubShoppingEmptyOpen") : t("hubShoppingEmptyClosed")}
          icon={ShoppingBag}
          title={t("hubEmptyShort")}
        />
      )}
    </>
  );
}
