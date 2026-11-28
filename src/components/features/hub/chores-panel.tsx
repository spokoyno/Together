"use client";

import { Plus } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";
import { ModalSheet } from "@/components/ui/modal-sheet";
import type { HubChore } from "@/components/features/hub/types";
import { addChore, completeChore, deleteChoreItem } from "@/lib/hub/lifestyle-actions";
import { formatDateLocalized } from "@/lib/dates";

type ChoreMember = {
  id: string;
  name: string;
};

type ChoresPanelProps = {
  chores: HubChore[];
  members: ChoreMember[];
};

type ChoresView = "pending" | "done";

export function ChoresPanel({ chores, members }: ChoresPanelProps) {
  const [view, setView] = useState<ChoresView>("pending");
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const { locale, t } = useLanguage();

  const pending = useMemo(
    () => chores.filter((chore) => chore.status === "pending"),
    [chores],
  );
  const done = useMemo(
    () => chores.filter((chore) => chore.status === "done"),
    [chores],
  );
  const visible = view === "pending" ? pending : done;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    startTransition(async () => {
      const result = await addChore(
        title,
        dueDate || undefined,
        assignedTo || null,
      );
      if (!result.ok) {
        setError(result.error ?? t("hubErrorAdd"));
        return;
      }
      setShowCreate(false);
      setTitle("");
      setDueDate("");
      setAssignedTo("");
    });
  }

  return (
    <>
      <div className="mb-5 flex gap-1 rounded-[1.25rem] surface-input p-1">
        <button
          className={`flex-1 rounded-2xl px-4 py-2 text-sm font-semibold ${view === "pending" ? "bg-surface-elevated text-foreground shadow-[0_4px_14px_-6px_var(--shadow),inset_0_1px_0_rgb(255_255_255/0.06)]" : "text-muted hover:text-foreground"}`}
          onClick={() => setView("pending")}
          type="button"
        >
          {t("hubPlannedTab")}
        </button>
        <button
          className={`flex-1 rounded-2xl px-4 py-2 text-sm font-semibold ${view === "done" ? "bg-surface-elevated text-foreground shadow-[0_4px_14px_-6px_var(--shadow),inset_0_1px_0_rgb(255_255_255/0.06)]" : "text-muted hover:text-foreground"}`}
          onClick={() => setView("done")}
          type="button"
        >
          {t("hubDoneTab")}
        </button>
      </div>

      <section className="grid gap-3">
        {visible.length ? (
          visible.map((chore) => (
            <article className="rounded-3xl surface-panel p-4" key={chore.id}>
              <div className="flex items-start justify-between gap-2">
                <p className="font-bold">{chore.title}</p>
                <ConfirmDeleteButton
                  disabled={isPending}
                  onConfirm={() =>
                    startTransition(async () => {
                      await deleteChoreItem(chore.id);
                    })
                  }
                />
              </div>
              <p className="mt-2 text-xs text-muted">
                {chore.status === "done" && chore.completed_by_name
                  ? t("hubCompletedBy", {
                      name: chore.completed_by_name,
                      date: formatDateLocalized(
                        locale,
                        chore.completed_at?.slice(0, 10) ?? chore.created_at.slice(0, 10),
                      ),
                    })
                  : [
                      chore.assigned_to_name
                        ? t("hubAssignedTo", { name: chore.assigned_to_name })
                        : null,
                      chore.due_date
                        ? t("hubDueDate", { date: formatDateLocalized(locale, chore.due_date) })
                        : null,
                      chore.author_name,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
              </p>
              {chore.status === "pending" ? (
                <button
                  className="mt-3 rounded-xl bg-accent-soft px-3 py-2 text-xs font-semibold text-accent"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(async () => {
                      await completeChore(chore.id);
                    })
                  }
                  type="button"
                >
                  {t("hubMarkDone")}
                </button>
              ) : null}
            </article>
          ))
        ) : (
          <EmptyState
            description={
              view === "pending" ? t("hubChoresEmptyOpen") : t("hubChoresEmptyClosed")
            }
            title={t("hubEmptyShort")}
          />
        )}
      </section>

      {view === "pending" ? (
        <button
          aria-label={t("hubChoresAdd")}
          className="fixed bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+5.25rem)] right-5 z-30 grid size-14 place-items-center rounded-full btn-primary"
          onClick={() => setShowCreate(true)}
          type="button"
        >
          <Plus aria-hidden className="size-7" />
        </button>
      ) : null}

      {showCreate ? (
        <ModalSheet as="form" onClose={() => setShowCreate(false)} onSubmit={submit} open>
            <p className="text-lg font-bold">{t("hubChoresNew")}</p>
            <div className="mt-3 grid gap-3">
              <input
                className="rounded-2xl surface-input px-4 py-3"
                onChange={(event) => setTitle(event.target.value)}
                placeholder={t("hubChoresTitlePlaceholder")}
                required
                value={title}
              />
              <input
                className="rounded-2xl surface-input px-4 py-3"
                onChange={(event) => setDueDate(event.target.value)}
                type="date"
                value={dueDate}
              />
              <select
                className="rounded-2xl surface-input px-4 py-3"
                onChange={(event) => setAssignedTo(event.target.value)}
                value={assignedTo}
              >
                <option value="">{t("hubChoresFairAuto")}</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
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
