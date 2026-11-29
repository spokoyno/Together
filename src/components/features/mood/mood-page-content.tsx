"use client";

import { Smile, Zap } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { useLanguage } from "@/components/providers/language-provider";
import { relativeTimeLocalized } from "@/lib/dates";
import { MOOD_LABEL_KEYS } from "@/lib/i18n/panel-keys";
import { saveMood } from "@/lib/mood/actions";
import { MOOD_EMOJI } from "@/lib/mood/labels";
import type { MoodLevel } from "@/types/domain";

type MoodEntry = {
  level: string;
  energy: number | null;
  note: string | null;
  created_at: string;
};

type MoodPageContentProps = {
  myMoods: MoodEntry[];
  partnerMoods: MoodEntry[];
  partnerName: string | null;
};

const moodLevels: MoodLevel[] = ["great", "good", "neutral", "irritated", "low", "hard"];
const energyLevels = [1, 2, 3, 4, 5];

function MoodTimeline({ moods, emptyTitle, emptyDescription }: {
  moods: MoodEntry[];
  emptyTitle: string;
  emptyDescription: string;
}) {
  const { locale, t } = useLanguage();

  if (!moods.length) {
    return <EmptyState description={emptyDescription} icon={Smile} title={emptyTitle} />;
  }

  return (
    <ol className="relative grid gap-2.5 before:absolute before:bottom-4 before:left-[1.45rem] before:top-4 before:w-px before:bg-border">
      {moods.map((mood) => {
        const level = mood.level as MoodLevel;
        return (
          <li className="relative flex items-start gap-3 rounded-[1.4rem] surface-panel p-3" key={mood.created_at}>
            <span
              aria-hidden
              className="relative grid size-9 shrink-0 place-items-center rounded-full bg-surface-elevated text-xl ring-4 ring-background"
            >
              {MOOD_EMOJI[level] ?? "🙂"}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-semibold">{MOOD_LABEL_KEYS[level] ? t(MOOD_LABEL_KEYS[level]) : mood.level}</p>
                <time className="shrink-0 text-xs text-muted">{relativeTimeLocalized(locale, mood.created_at)}</time>
              </div>
              {mood.energy ? (
                <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                  <Zap aria-hidden className="size-3 text-accent-2" />
                  {mood.energy}/5
                </p>
              ) : null}
              {mood.note ? <p className="mt-1 text-sm leading-6 text-foreground/85">{mood.note}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function MoodPageContent({ myMoods, partnerMoods, partnerName }: MoodPageContentProps) {
  const { t } = useLanguage();

  return (
    <>
      <h1 className="text-[2.1rem] leading-tight">{t("moodPageTitle")}</h1>
      <p className="mt-2 leading-7 text-muted">{t("moodPageHint")}</p>

      <form action={saveMood} className="mt-7 rounded-[1.9rem] surface-card p-5">
        <fieldset>
          <legend className="font-display text-lg font-semibold">{t("moodHowAreYou")}</legend>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {moodLevels.map((level, index) => (
              <label className="cursor-pointer" key={level}>
                <input
                  className="peer sr-only"
                  defaultChecked={index === 1}
                  name="level"
                  required
                  type="radio"
                  value={level}
                />
                <span className="flex flex-col items-center gap-1.5 rounded-2xl surface-input px-1 py-3 text-xs font-semibold text-muted transition-all peer-checked:border-accent/50 peer-checked:bg-accent-soft peer-checked:text-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent">
                  <span aria-hidden className="text-2xl leading-none">
                    {MOOD_EMOJI[level]}
                  </span>
                  {t(MOOD_LABEL_KEYS[level])}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="flex items-center gap-1.5 text-sm font-semibold">
            <Zap aria-hidden className="size-4 text-accent-2" />
            {t("moodEnergy")}
          </legend>
          <div className="mt-2.5 grid grid-cols-5 gap-1.5">
            {energyLevels.map((value) => (
              <label className="cursor-pointer" key={value}>
                <input className="peer sr-only" name="energy" type="radio" value={value} />
                <span className="grid h-11 place-items-center rounded-xl surface-input text-sm font-semibold tabular-nums text-muted transition-all peer-checked:border-accent-2/50 peer-checked:bg-accent-2/15 peer-checked:text-accent-2 peer-focus-visible:ring-2 peer-focus-visible:ring-accent">
                  {value}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <textarea
          aria-label={t("moodNotePlaceholder")}
          className="mt-5 w-full resize-none rounded-2xl surface-input px-4 py-3"
          maxLength={500}
          name="note"
          placeholder={t("moodNotePlaceholder")}
          rows={2}
        />
        <button className="mt-4 min-h-12 w-full rounded-2xl btn-primary px-4 py-3 font-semibold" type="submit">
          {t("moodShare")}
        </button>
      </form>

      <section className="mt-9">
        <h2 className="mb-3 px-1 font-display text-xl font-semibold">{t("moodHistoryTitle")}</h2>
        <MoodTimeline
          emptyDescription={t("moodHistoryEmptyDesc")}
          emptyTitle={t("moodHistoryEmpty")}
          moods={myMoods}
        />
      </section>

      {partnerName ? (
        <section className="mt-9">
          <h2 className="mb-3 px-1 font-display text-xl font-semibold">{partnerName}</h2>
          <MoodTimeline
            emptyDescription={t("moodPartnerQuietDesc")}
            emptyTitle={t("moodPartnerQuiet")}
            moods={partnerMoods}
          />
        </section>
      ) : null}
    </>
  );
}
