"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Plus, X } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { ModalSheet } from "@/components/ui/modal-sheet";
import { saveMood } from "@/lib/mood/actions";

const EMOJI_OPTIONS = ["✨", "🥰", "😌", "🫶", "🔥", "🌙", "☕", "🎧", "🌸", "💫", "🙂", "😴"];

type CustomMoodButtonProps = {
  customLabel?: string | null;
  customEmoji?: string | null;
  disabled?: boolean;
};

export function CustomMoodButton({ customLabel, customEmoji, disabled }: CustomMoodButtonProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [emoji, setEmoji] = useState("✨");
  const [isPending, startTransition] = useTransition();

  const hasCustom = Boolean(customLabel?.trim());

  function openModal() {
    setLabel(customLabel?.trim() ?? "");
    setEmoji(customEmoji ?? "✨");
    setOpen(true);
  }

  function closeModal() {
    setOpen(false);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = label.trim();
    if (!trimmed) {
      return;
    }

    const formData = new FormData();
    formData.set("level", "neutral");
    formData.set("customLabel", trimmed);
    formData.set("customEmoji", emoji);

    startTransition(async () => {
      await saveMood(formData);
      closeModal();
      router.refresh();
    });
  }

  return (
    <>
      {hasCustom ? (
        <button
          aria-pressed
          className="flex w-[4.6rem] shrink-0 flex-col items-center gap-1.5 rounded-2xl bg-accent-soft px-1 py-2.5 text-[11px] font-semibold text-accent ring-1 ring-accent/40 disabled:opacity-60"
          disabled={disabled || isPending}
          onClick={openModal}
          type="button"
        >
          <span aria-hidden className="text-2xl leading-none">
            {customEmoji ?? "✨"}
          </span>
          <span className="w-full truncate">{customLabel}</span>
        </button>
      ) : (
        <button
          className="flex w-[4.6rem] shrink-0 flex-col items-center gap-1.5 rounded-2xl border border-dashed border-border px-1 py-2.5 text-[11px] font-semibold text-muted disabled:opacity-60"
          disabled={disabled || isPending}
          onClick={openModal}
          type="button"
        >
          <span className="grid size-6 place-items-center">
            <Plus aria-hidden className="size-5" />
          </span>
          <span className="w-full truncate">{t("moodCustomAdd")}</span>
        </button>
      )}

      {open ? (
        <ModalSheet as="form" onClose={closeModal} onSubmit={submit} open>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-lg font-semibold">{t("moodCustomTitle")}</p>
              <button
                aria-label={t("commonClose")}
                className="grid size-9 place-items-center rounded-full surface-input"
                onClick={closeModal}
                type="button"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>

            <label className="grid gap-2">
              <span className="text-sm font-medium">{t("moodCustomLabel")}</span>
              <input
                className="rounded-2xl surface-input px-4 py-3"
                maxLength={40}
                onChange={(event) => setLabel(event.target.value)}
                placeholder={t("moodCustomPlaceholder")}
                required
                value={label}
              />
            </label>

            <p className="mt-4 text-sm font-medium">{t("moodCustomEmoji")}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {EMOJI_OPTIONS.map((option) => (
                <button
                  className={`grid size-11 place-items-center rounded-2xl text-xl ${
                    emoji === option
                      ? "bg-accent-soft ring-2 ring-accent"
                      : "surface-input"
                  }`}
                  key={option}
                  onClick={() => setEmoji(option)}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>

            <button
              className="mt-5 w-full rounded-2xl btn-primary py-3 font-semibold disabled:opacity-60"
              disabled={isPending || !label.trim()}
              type="submit"
            >
              {isPending ? t("commonSaving") : t("commonSave")}
            </button>
        </ModalSheet>
      ) : null}
    </>
  );
}
