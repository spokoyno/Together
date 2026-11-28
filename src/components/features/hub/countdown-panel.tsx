"use client";

import { Plus, Timer, Trash2 } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { ModalSheet } from "@/components/ui/modal-sheet";
import type { HubCountdownEvent } from "@/components/features/hub/types";
import { addCountdownEvent, deleteCountdownEvent } from "@/lib/hub/lifestyle-actions";
import { daysUntil, formatDateLocalized, todayIso } from "@/lib/dates";

type CountdownPanelProps = {
  events: HubCountdownEvent[];
};

export function CountdownPanel({ events }: CountdownPanelProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const { locale, t } = useLanguage();

  const today = todayIso();
  const upcoming = useMemo(
    () => events.filter((event) => event.target_date >= today),
    [events, today],
  );
  const past = useMemo(
    () => events.filter((event) => event.target_date < today).reverse(),
    [events, today],
  );

  function countdownLabel(target: string) {
    const days = daysUntil(target);
    if (days === 0) {
      return t("countdownTodayExclaim");
    }
    if (days === 1) {
      return t("countdownTomorrow");
    }
    return t("countdownInDays", { days });
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    startTransition(async () => {
      const result = await addCountdownEvent(title, targetDate);
      if (!result.ok) {
        setError(result.error ?? t("hubErrorAdd"));
        return;
      }
      setShowCreate(false);
      setTitle("");
      setTargetDate("");
    });
  }

  return (
    <>
      <section className="grid gap-3">
        {upcoming.length ? (
          upcoming.map((event) => (
            <article
              className="relative flex items-center gap-4 overflow-hidden rounded-[1.6rem] surface-card p-4"
              key={event.id}
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -left-8 -top-10 size-32 rounded-full bg-accent/15 blur-2xl"
              />
              <div className="relative grid w-[4.5rem] shrink-0 place-items-center rounded-[1.2rem] bg-accent-soft py-3 text-center">
                <span className="font-display text-3xl font-semibold leading-none tabular-nums text-accent">
                  {daysUntil(event.target_date)}
                </span>
                <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-accent/80">
                  {t("commonDays")}
                </span>
              </div>
              <div className="relative flex min-w-0 flex-1 items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-muted">
                    <Timer aria-hidden className="size-3.5" />
                    <p className="text-xs font-medium">{countdownLabel(event.target_date)}</p>
                  </div>
                  <p className="mt-1 font-display text-lg font-semibold leading-snug">{event.title}</p>
                  <p className="mt-0.5 text-xs text-muted">{formatDateLocalized(locale, event.target_date)}</p>
                </div>
                <button
                  aria-label={t("commonDelete")}
                  className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:text-danger-text"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(async () => {
                      await deleteCountdownEvent(event.id);
                    })
                  }
                  type="button"
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </div>
            </article>
          ))
        ) : (
          <EmptyState
            description={t("hubCountdownEmptyDesc")}
            title={t("hubCountdownEmpty")}
          />
        )}
      </section>

      {past.length ? (
        <section className="mt-6">
          <p className="mb-3 text-sm font-semibold text-muted">{t("hubCountdownPast")}</p>
          <div className="grid gap-2">
            {past.map((event) => (
              <article className="rounded-2xl surface-input px-4 py-3 opacity-80" key={event.id}>
                <p className="font-semibold">{event.title}</p>
                <p className="mt-1 text-xs text-muted">{formatDateLocalized(locale, event.target_date)}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <button
        aria-label={t("hubCountdownAddEvent")}
        className="fixed bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+5.25rem)] right-5 z-30 grid size-14 place-items-center rounded-full btn-primary"
        onClick={() => setShowCreate(true)}
        type="button"
      >
        <Plus aria-hidden className="size-7" />
      </button>

      {showCreate ? (
        <ModalSheet as="form" onClose={() => setShowCreate(false)} onSubmit={submit} open>
            <p className="font-display text-xl font-semibold">{t("hubCountdownNewEvent")}</p>
            <div className="mt-3 grid gap-3">
              <input
                className="rounded-2xl surface-input px-4 py-3"
                onChange={(event) => setTitle(event.target.value)}
                placeholder={t("hubCountdownEventPlaceholder")}
                required
                value={title}
              />
              <input
                className="rounded-2xl surface-input px-4 py-3"
                onChange={(event) => setTargetDate(event.target.value)}
                required
                type="date"
                value={targetDate}
              />
              {error ? <p className="alert-error rounded-xl px-3 py-2 text-sm">{error}</p> : null}
              <button
                className="rounded-2xl btn-primary py-3 font-semibold disabled:opacity-60"
                disabled={isPending}
                type="submit"
              >
                {t("commonAdd")}
              </button>
            </div>
        </ModalSheet>
      ) : null}
    </>
  );
}
