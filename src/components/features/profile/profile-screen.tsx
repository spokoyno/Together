"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Bell, ChevronRight, Heart, LogOut, Pencil, Settings, Shield } from "lucide-react";
import { signOut } from "@/app/auth/actions";
import { ExportDataButton } from "@/components/features/profile/export-data-button";
import { NotificationsPanel, type InAppNotification } from "@/components/features/profile/notifications-panel";
import { PalettePicker } from "@/components/features/profile/palette-picker";
import { LanguagePicker } from "@/components/features/profile/language-picker";
import { PushNotificationsSetup } from "@/components/pwa/push-notifications-setup";
import { PwaInstallHelp } from "@/components/pwa/pwa-install-help";
import { LeaveCoupleButton } from "@/components/features/pair/leave-couple-button";
import { AvatarUpload } from "@/components/features/profile/avatar-upload";
import { GenderSelect } from "@/components/features/profile/gender-select";
import { UserAvatar } from "@/components/ui/user-avatar";
import { ModalSheet } from "@/components/ui/modal-sheet";
import { updateProfile } from "@/lib/profile/actions";
import { useLanguage } from "@/components/providers/language-provider";
import type { MessageKey } from "@/lib/i18n/messages";
import type { CoupleStats } from "@/lib/profile/stats.server";
import type { ProfileGender } from "@/types/domain";

const GENDER_KEYS: Record<ProfileGender, MessageKey> = {
  female: "genderFemale",
  male: "genderMale",
  other: "genderOther",
};

type ProfileScreenProps = {
  userId: string;
  email: string;
  displayName: string;
  gender: ProfileGender | null;
  avatarUrl?: string | null;
  partnerAvatarUrl?: string | null;
  relationshipStartedOn: string | null;
  partnerName: string | null;
  partnerId: string | null;
  daysTogether: number | null;
  stats: CoupleStats | null;
  isComplete: boolean;
  hasCouple: boolean;
  pushConfig: {
    serverReady: boolean;
    serviceRoleConfigured: boolean;
    vapidConfigured: boolean;
    vapidPublicKey: string | null;
    initialSubscriptionCount: number;
  };
  notifications: InAppNotification[];
};

type Tab = "settings" | "notifications" | "account";

export function ProfileScreen({
  userId,
  email,
  displayName,
  gender,
  avatarUrl,
  partnerAvatarUrl,
  relationshipStartedOn,
  partnerName,
  partnerId,
  daysTogether,
  stats,
  isComplete,
  hasCouple,
  pushConfig,
  notifications,
}: ProfileScreenProps) {
  const { t } = useLanguage();
  const [tab, setTab] = useState<Tab>(() =>
    notifications.some((item) => !item.read_at) ? "notifications" : "settings",
  );
  const [showEdit, setShowEdit] = useState(false);
  const resolvedName = displayName || t("defaultDisplayName");
  const [name, setName] = useState(displayName || resolvedName);
  const [profileGender, setProfileGender] = useState<ProfileGender | "">(gender ?? "");
  const [relationshipDate, setRelationshipDate] = useState(relationshipStartedOn ?? "");
  const [isPending, startTransition] = useTransition();

  function handleSaveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData();
    formData.set("displayName", name);
    if (profileGender) {
      formData.set("gender", profileGender);
    }
    if (relationshipDate) {
      formData.set("relationshipStartedOn", relationshipDate);
    }

    startTransition(async () => {
      await updateProfile(formData);
      setShowEdit(false);
    });
  }

  const unreadCount = notifications.filter((item) => !item.read_at).length;

  const tabButtons: { id: Tab; label: string; shortLabel: string; icon: typeof Settings; badge?: boolean }[] = [
    { id: "settings", label: t("profileSettings"), shortLabel: t("profileSettingsShort"), icon: Settings },
    { id: "notifications", label: t("profileNotifications"), shortLabel: t("profileNotificationsShort"), icon: Bell, badge: unreadCount > 0 },
    { id: "account", label: t("profileAccount"), shortLabel: t("profileAccount"), icon: Shield },
  ];

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-32 pt-8">
      <section className="relative flex flex-col items-center text-center">
        <button
          aria-label={t("profileEdit")}
          className="absolute right-0 top-0 inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold surface-panel"
          onClick={() => setShowEdit(true)}
          type="button"
        >
          <Pencil aria-hidden className="size-3.5" />
          {t("profileEdit")}
        </button>
        <div className="rounded-full p-[3px] [background:linear-gradient(135deg,var(--accent),var(--accent-2))]">
          <div className="rounded-full ring-4 ring-background">
            <AvatarUpload imageUrl={avatarUrl} name={resolvedName} size="lg" userId={userId} />
          </div>
        </div>
        <h1 className="mt-4 max-w-full truncate text-[1.9rem] leading-tight">{resolvedName}</h1>
        <p className="mt-1 max-w-full truncate text-sm text-muted">
          {email}
          {gender ? " · " + t(GENDER_KEYS[gender]) : ""}
        </p>
      </section>

      {isComplete && partnerName && partnerId ? (
        <Link
          className="group mt-6 flex items-center gap-3 rounded-[1.6rem] surface-card p-3 pr-4"
          href="/profile/partner"
        >
          <div className="flex items-center">
            <UserAvatar imageUrl={avatarUrl} name={resolvedName} size="sm" />
            <span className="z-10 -mx-1.5 grid size-6 place-items-center rounded-full bg-accent-fill text-on-accent ring-2 ring-surface">
              <Heart aria-hidden className="size-3 fill-current" />
            </span>
            <UserAvatar imageUrl={partnerAvatarUrl} name={partnerName} size="sm" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{partnerName}</p>
            {daysTogether !== null ? (
              <p className="text-xs text-muted">{t("profileTogetherDays", { days: daysTogether })}</p>
            ) : null}
          </div>
          <ChevronRight aria-hidden className="size-4 text-muted transition-transform group-hover:translate-x-0.5" />
        </Link>
      ) : null}

      <div className="mt-6 flex rounded-[1.4rem] surface-input p-1">
        {tabButtons.map(({ id, label, shortLabel, icon: Icon, badge }) => (
          <button
            aria-label={label}
            className={`relative flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[1.1rem] px-2 py-2 text-sm font-semibold ${
              tab === id
                ? "bg-surface-elevated text-foreground shadow-[0_4px_14px_-6px_var(--shadow),inset_0_1px_0_rgb(255_255_255/0.06)]"
                : "text-muted hover:text-foreground"
            }`}
            key={id}
            onClick={() => setTab(id)}
            type="button"
          >
            <span className="relative inline-flex">
              <Icon aria-hidden className="size-5 shrink-0" />
              {badge ? (
                <span
                  aria-hidden
                  className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-badge-bg"
                />
              ) : null}
            </span>
            <span className="hidden w-full truncate text-center text-[11px] min-[380px]:inline min-[380px]:text-xs">
              <span className="min-[430px]:hidden">{shortLabel}</span>
              <span className="hidden min-[430px]:inline">{label}</span>
            </span>
          </button>
        ))}
      </div>

      {tab === "settings" ? (
        <section className="mt-5 grid gap-4">
          <PalettePicker />
          <LanguagePicker />

          <PwaInstallHelp />

          {isComplete ? (
            <PushNotificationsSetup
              initialSubscriptionCount={pushConfig.initialSubscriptionCount}
              serverReady={pushConfig.serverReady}
              serviceRoleConfigured={pushConfig.serviceRoleConfigured}
              vapidConfigured={pushConfig.vapidConfigured}
              vapidPublicKey={pushConfig.vapidPublicKey}
            />
          ) : null}

          {stats ? (
            <div className="rounded-[1.75rem] surface-panel p-5">
              <p className="font-display text-lg font-semibold">{t("profileStats")}</p>
              <dl className="mt-4 grid grid-cols-3 gap-2">
                {(
                  [
                    ["profileStatsFeed", stats.feed],
                    ["profileStatsMovies", stats.movies],
                    ["profileStatsGames", stats.games],
                    ["profileStatsSeries", stats.tvSeries],
                    ["profileStatsCartoons", stats.cartoons],
                    ["profileStatsAnime", stats.anime],
                    ["profileStatsBooks", stats.books],
                    ["profileStatsDishes", stats.dishes],
                    ["profileStatsCompliments", stats.compliments],
                    ["profileStatsWishes", stats.wishes],
                    ["profileStatsChatPhotos", stats.chatPhotos],
                    ["profileStatsAdventures", stats.adventures],
                  ] as const
                ).map(([key, value]) => (
                  <div className="flex flex-col-reverse rounded-2xl bg-input-bg px-3 py-2.5" key={key}>
                    <dt className="truncate text-[11px] font-medium text-muted">{t(key)}</dt>
                    <dd className="font-display text-2xl font-semibold tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {!isComplete && hasCouple ? (
            <div className="rounded-3xl surface-panel border-dashed p-5">
              <p className="font-semibold">{t("profileWaitingPartner")}</p>
              <Link className="mt-3 inline-block text-accent" href="/pair">
                {t("profileManageInvite")}
              </Link>
            </div>
          ) : null}

          {!hasCouple ? (
            <div className="rounded-3xl surface-panel border-dashed p-5">
              <Link className="text-accent" href="/pair">
                {t("profileCreatePair")}
              </Link>
            </div>
          ) : null}
        </section>
      ) : tab === "notifications" ? (
        <div className="mt-5">
          <NotificationsPanel notifications={notifications} />
        </div>
      ) : (
        <section className="mt-5 grid gap-4">
          <ExportDataButton />

          {isComplete ? <LeaveCoupleButton variant="complete" /> : hasCouple ? <LeaveCoupleButton variant="solo" /> : null}

          <div className="rounded-3xl surface-panel p-5">
            <p className="font-semibold">{t("profileDeleteAccount")}</p>
            <p className="mt-2 text-sm leading-6 text-muted">{t("profileDeleteHint")}</p>
          </div>

          <form action={signOut}>
            <button
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl surface-panel px-5 py-4 font-semibold"
              type="submit"
            >
              <LogOut aria-hidden className="size-5" />
              {t("profileSignOut")}
            </button>
          </form>
        </section>
      )}

      {showEdit ? (
        <ModalSheet as="form" onClose={() => setShowEdit(false)} onSubmit={handleSaveProfile} open>
            <p className="font-display text-xl font-semibold">{t("profileEditTitle")}</p>
            <div className="mt-4 grid gap-3">
              <label className="grid gap-2">
                <span className="text-sm font-semibold">{t("profileName")}</span>
                <input
                  className="rounded-2xl surface-input px-4 py-3"
                  onChange={(event) => setName(event.target.value)}
                  required
                  value={name}
                />
              </label>
              <div className="grid gap-2">
                <span className="text-sm font-semibold">{t("profileGender")}</span>
                <GenderSelect
                  disabled={isPending}
                  onChange={setProfileGender}
                  value={profileGender}
                />
              </div>
              {relationshipStartedOn !== null ? (
                <input
                  className="rounded-2xl surface-input px-4 py-3"
                  onChange={(event) => setRelationshipDate(event.target.value)}
                  type="date"
                  value={relationshipDate}
                />
              ) : null}
              <button
                className="rounded-2xl btn-primary px-4 py-3 font-semibold disabled:opacity-60"
                disabled={isPending}
                type="submit"
              >
                {isPending ? t("profileSaving") : t("profileSave")}
              </button>
              <button
                className="rounded-2xl surface-input px-4 py-3 font-semibold"
                onClick={() => setShowEdit(false)}
                type="button"
              >
                {t("profileCancel")}
              </button>
            </div>
        </ModalSheet>
      ) : null}
    </main>
  );
}
