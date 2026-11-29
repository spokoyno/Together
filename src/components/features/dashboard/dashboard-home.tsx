"use client";

import Link from "next/link";
import { ArrowUpRight, Heart, MessageCircleQuestion } from "lucide-react";
import { useTransition } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { UserAvatar } from "@/components/ui/user-avatar";
import { CustomMoodButton } from "@/components/features/mood/custom-mood-button";
import { DashboardPanels } from "@/components/features/dashboard/dashboard-panels";
import { saveMood } from "@/lib/mood/actions";
import { DASHBOARD_MOODS, MOOD_EMOJI } from "@/lib/mood/labels";
import { MOOD_LABEL_KEYS } from "@/lib/i18n/panel-keys";
import { daysUntil, formatDateLocalized } from "@/lib/dates";
import type { DashboardPanelPreference } from "@/lib/hub/panels-preferences";
import type { MoodLevel } from "@/types/domain";

type NearestCountdown = {
  id: string;
  title: string;
  target_date: string;
};

type MoodSnapshot = {
  level: MoodLevel | null;
  customLabel?: string | null;
  customEmoji?: string | null;
};

type DashboardHomeProps = {
  myName: string;
  myAvatarUrl: string | null;
  partnerName: string;
  partnerAvatarUrl: string | null;
  daysTogether: number | null;
  relationshipStartedOn: string | null;
  heroPhotoUrl: string | null;
  myMood: MoodSnapshot;
  partnerMood: MoodSnapshot;
  dailyQuestionPrompt: string;
  panelPreferences: DashboardPanelPreference[];
  nearestCountdown: NearestCountdown | null;
};

export function DashboardHome({
  myName,
  myAvatarUrl,
  partnerName,
  partnerAvatarUrl,
  daysTogether,
  relationshipStartedOn,
  heroPhotoUrl,
  myMood,
  partnerMood,
  dailyQuestionPrompt,
  panelPreferences,
  nearestCountdown,
}: DashboardHomeProps) {
  const { locale, t } = useLanguage();
  const [isPending, startTransition] = useTransition();

  const hour = new Date().getHours();
  const greeting =
    hour < 5 || hour >= 18
      ? t("greetingEvening")
      : hour < 12
        ? t("greetingMorning")
        : t("greetingAfternoon");

  function pickMood(level: MoodLevel) {
    const formData = new FormData();
    formData.set("level", level);
    startTransition(async () => {
      await saveMood(formData);
    });
  }

  const partnerMoodEmoji = partnerMood.customLabel
    ? (partnerMood.customEmoji ?? "🙂")
    : partnerMood.level
      ? MOOD_EMOJI[partnerMood.level]
      : null;
  const partnerMoodLabel = partnerMood.customLabel
    ? partnerMood.customLabel
    : partnerMood.level
      ? t(MOOD_LABEL_KEYS[partnerMood.level])
      : t("moodPartnerQuiet");

  const countdownDays = nearestCountdown ? daysUntil(nearestCountdown.target_date) : null;

  return (
    <div className="stagger">
      <header className="mb-5 flex items-end justify-between gap-3" style={{ "--i": 0 } as React.CSSProperties}>
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">
            {formatDateLocalized(locale, new Date().toISOString())}
          </p>
          <h1 className="mt-1 text-balance text-[1.75rem] leading-tight">
            {greeting}
            {myName ? `, ${myName}` : ""}
          </h1>
        </div>
        <UserAvatar href="/profile" imageUrl={myAvatarUrl} name={myName || t("commonYou")} size="sm" />
      </header>

      {/* The couple: a photo from your memories, both faces and the days you've been together. */}
      <section
        className="relative overflow-hidden rounded-[2rem] surface-card"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        {heroPhotoUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt=""
              className="absolute inset-0 size-full object-cover"
              fetchPriority="high"
              height={900}
              src={heroPhotoUrl}
              width={900}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/10" />
          </>
        ) : (
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(90%_80%_at_80%_0%,var(--glow),transparent_70%)]"
          />
        )}

        <div className="relative flex min-h-60 flex-col justify-between p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center">
              {/* Ring colours are the two inks: mine and my partner's (DESIGN.md). */}
              <div className="rounded-full p-[3px] bg-me">
                <div className="rounded-full ring-2 ring-background">
                  <UserAvatar imageUrl={myAvatarUrl} name={myName || t("commonYou")} size="md" />
                </div>
              </div>
              <div className="z-10 -mx-2 grid size-8 place-items-center rounded-full btn-primary ring-[3px] ring-background">
                <Heart aria-hidden className="heartbeat size-4 fill-current" />
              </div>
              <div className="rounded-full p-[3px] bg-you">
                <div className="rounded-full ring-2 ring-background">
                  <UserAvatar imageUrl={partnerAvatarUrl} name={partnerName} size="md" />
                </div>
              </div>
            </div>

            <Link
              className="flex max-w-[55%] items-center gap-2 rounded-full bg-background/85 py-1.5 pl-2 pr-3 ring-1 ring-you/40"
              href="/mood"
            >
              {partnerMoodEmoji ? (
                <span aria-hidden className="text-lg leading-none">
                  {partnerMoodEmoji}
                </span>
              ) : null}
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[10px] font-semibold text-you">
                  {t("dashboardPartnerMood", { name: partnerName })}
                </span>
                <span className="block truncate text-xs font-semibold">{partnerMoodLabel}</span>
              </span>
            </Link>
          </div>

          <div className="mt-10">
            <p className="font-display text-[3.5rem] font-semibold leading-none tracking-tight tabular-nums">
              {daysTogether ?? "…"}
            </p>
            <p className="mt-2 text-sm font-medium text-foreground/85">
              {t("dashboardDaysTogether")}
              {relationshipStartedOn ? (
                <span className="text-muted">
                  {" · "}
                  {t("dashboardSince", { date: formatDateLocalized(locale, relationshipStartedOn) })}
                </span>
              ) : null}
            </p>
          </div>
        </div>
      </section>

      <section className="mt-5" style={{ "--i": 2 } as React.CSSProperties}>
        <h2 className="px-1 text-sm font-semibold text-muted">{t("moodHowAreYou")}</h2>
        <div className="scrollbar-none -mx-5 mt-2.5 flex gap-2 overflow-x-auto px-5 pb-1">
          {DASHBOARD_MOODS.map((level) => {
            const selected = myMood.level === level && !myMood.customLabel;
            return (
              <button
                aria-pressed={selected}
                className={`flex w-[4.6rem] shrink-0 flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 text-[11px] font-semibold disabled:opacity-60 ${
                  selected
                    ? "bg-accent-soft text-accent ring-1 ring-accent/40"
                    : "surface-panel text-muted"
                }`}
                disabled={isPending}
                key={level}
                onClick={() => pickMood(level)}
                type="button"
              >
                <span
                  aria-hidden
                  className={`text-2xl leading-none transition-transform duration-300 ${selected ? "scale-110" : ""}`}
                >
                  {MOOD_EMOJI[level]}
                </span>
                <span className="w-full truncate">{t(MOOD_LABEL_KEYS[level])}</span>
              </button>
            );
          })}
          <CustomMoodButton
            customEmoji={myMood.customEmoji}
            customLabel={myMood.customLabel}
            disabled={isPending}
          />
        </div>
      </section>

      <div
        className={`mt-4 grid gap-3 ${nearestCountdown ? "grid-cols-[1fr_1.35fr]" : "grid-cols-1"}`}
        style={{ "--i": 3 } as React.CSSProperties}
      >
        {nearestCountdown && countdownDays !== null ? (
          <Link
            className="dashboard-panel-card flex flex-col justify-between rounded-[1.6rem] p-4"
            href="/memories/countdown"
          >
            <p className="font-display text-4xl font-semibold leading-none tabular-nums text-accent-2">
              {countdownDays}
            </p>
            <div className="mt-4">
              <p className="text-[11px] font-medium text-muted">
                {countdownDays === 0
                  ? t("countdownToday")
                  : countdownDays === 1
                    ? t("countdownTomorrow")
                    : t("countdownInDays", { days: countdownDays })}
              </p>
              <p className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug">
                {nearestCountdown.title}
              </p>
            </div>
          </Link>
        ) : null}

        <Link className="dashboard-panel-card group flex flex-col rounded-[1.6rem] p-4" href="/question">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-accent">
              <MessageCircleQuestion aria-hidden className="size-3.5" />
              {t("dashboardQuestionTitle")}
            </span>
            <ArrowUpRight
              aria-hidden
              className="size-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </div>
          <p className="mt-3 font-display-italic text-[1.05rem] italic leading-snug">
            {dailyQuestionPrompt || t("dashboardQuestionSoon")}
          </p>
          <span className="mt-auto pt-3 text-xs font-semibold text-accent">{t("dashboardAnswer")} →</span>
        </Link>
      </div>

      <div style={{ "--i": 4 } as React.CSSProperties}>
        <DashboardPanels preferences={panelPreferences} />
      </div>
    </div>
  );
}
