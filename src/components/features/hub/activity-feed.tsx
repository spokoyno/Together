"use client";

import Link from "next/link";
import {
  BookHeart,
  BookOpen,
  ChefHat,
  ChevronRight,
  Clapperboard,
  Gift,
  Heart,
  ListChecks,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { formatDateLocalized } from "@/lib/dates";
import type { ActivityFeedItem } from "@/lib/hub/activity-feed.server";
import { EmptyState } from "@/components/ui/empty-state";
import { useLanguage } from "@/components/providers/language-provider";
import type { MessageKey } from "@/lib/i18n/messages";

const KIND_KEYS: Record<ActivityFeedItem["kind"], MessageKey> = {
  memory: "feedKindMemory",
  movie_watched: "feedKindMovie",
  cooking: "feedKindCooking",
  wish_fulfilled: "feedKindWishlist",
  tier_completed: "feedKindTier",
  book_read: "feedKindBook",
  poll_completed: "feedKindPoll",
};

function feedSubtitle(item: ActivityFeedItem, t: (key: MessageKey, params?: Record<string, string | number>) => string) {
  if (item.kind === "memory") {
    return item.subtitle;
  }
  if (item.kind === "book_read") {
    return item.meta?.book_author
      ? t("feedActivityBookAuthor", { author: item.meta.book_author })
      : t("feedActivityBook");
  }
  if (item.kind === "poll_completed") {
    if (item.meta?.poll_correct != null && item.meta?.poll_total != null) {
      return t("feedActivityPollScore", {
        correct: item.meta.poll_correct,
        total: item.meta.poll_total,
      });
    }
    return t("feedActivityPollDone");
  }

  const subtitleKeys: Partial<Record<ActivityFeedItem["kind"], MessageKey>> = {
    movie_watched: "feedActivityMovie",
    cooking: "feedActivityCooking",
    wish_fulfilled: "feedActivityWish",
    tier_completed: "feedActivityTier",
  };

  const key = subtitleKeys[item.kind];
  return key ? t(key) : item.subtitle;
}

const KIND_ICONS: Record<ActivityFeedItem["kind"], LucideIcon> = {
  memory: BookHeart,
  movie_watched: Clapperboard,
  cooking: ChefHat,
  wish_fulfilled: Gift,
  tier_completed: Trophy,
  book_read: BookOpen,
  poll_completed: ListChecks,
};

function monthKey(value: string) {
  return value.slice(0, 7);
}

function formatMonth(locale: string, value: string) {
  const label = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(
    new Date(`${value.slice(0, 7)}-01T12:00:00`),
  );
  return label.charAt(0).toUpperCase() + label.slice(1);
}

type ActivityFeedProps = {
  items: ActivityFeedItem[];
};

export function ActivityFeed({ items }: ActivityFeedProps) {
  const { locale, t } = useLanguage();

  const groups: Array<{ month: string; items: ActivityFeedItem[] }> = [];
  for (const item of items) {
    const key = monthKey(item.happened_at);
    const last = groups.at(-1);
    if (last && last.month === key) {
      last.items.push(item);
    } else {
      groups.push({ month: key, items: [item] });
    }
  }

  return (
    <>
      <header>
        <h1 className="text-[2rem] leading-tight">{t("feedTitle")}</h1>
        <p className="mt-1.5 text-sm text-muted">{t("feedSubtitle")}</p>
      </header>

      {items.length ? (
        <div className="mt-7 space-y-8">
          {groups.map((group) => (
            <section key={group.month}>
              <h2 className="mb-3 flex items-center gap-3 px-1 font-display text-lg font-semibold">
                {formatMonth(locale, group.month)}
                <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
              </h2>
              <div className="grid gap-3">
                {group.items.map((item) => (
                  <FeedCard item={item} key={item.id} locale={locale} t={t} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState description={t("feedEmptyHint")} icon={Heart} title={t("feedEmpty")} />
        </div>
      )}
    </>
  );
}

type Translate = (key: MessageKey, params?: Record<string, string | number>) => string;

function FeedCard({ item, locale, t }: { item: ActivityFeedItem; locale: string; t: Translate }) {
  const Icon = KIND_ICONS[item.kind];
  const title = item.title || (item.kind === "memory" ? t("feedDefaultMoment") : item.title);
  const subtitle = feedSubtitle(item, t);
  const date = formatDateLocalized(locale, item.happened_at.slice(0, 10));
  const actor = item.actor_name || t("defaultPartner");

  const body = item.media_url ? (
    <article className="group relative overflow-hidden rounded-[1.6rem] surface-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt=""
        className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-[var(--ease-soft)] group-hover:scale-[1.03]"
        height={600}
        loading="lazy"
        src={item.media_url}
        width={800}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white">
        <Icon aria-hidden className="size-3.5" />
        {t(KIND_KEYS[item.kind])}
      </span>
      <div className="absolute inset-x-0 bottom-0 p-4 text-white">
        <h3 className="font-display text-xl font-semibold leading-snug">{title}</h3>
        {subtitle ? <p className="mt-1 line-clamp-2 text-sm text-white/80">{subtitle}</p> : null}
        <p className="mt-2 text-xs text-white/65">
          {actor} · {date}
        </p>
      </div>
    </article>
  ) : (
    <article className="flex gap-3.5 rounded-[1.4rem] surface-panel p-3.5">
      <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
        <Icon aria-hidden className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold text-accent">{t(KIND_KEYS[item.kind])}</p>
        <h3 className="mt-0.5 font-semibold leading-snug">{title}</h3>
        {subtitle ? <p className="mt-0.5 line-clamp-2 text-sm text-muted">{subtitle}</p> : null}
        <p className="mt-1.5 text-xs text-muted">
          {actor} · {date}
        </p>
      </div>
      {item.link_path ? <ChevronRight aria-hidden className="size-4 self-center text-muted" /> : null}
    </article>
  );

  return item.link_path ? (
    <Link className="block rounded-[1.6rem] transition-transform active:scale-[0.985]" href={item.link_path}>
      {body}
    </Link>
  ) : (
    body
  );
}
