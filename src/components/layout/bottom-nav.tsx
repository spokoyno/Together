"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  Home,
  ListTodo,
  MessageCircle,
  UserRound,
} from "lucide-react";
import { setAppBadgeCount } from "@/lib/pwa/app-badge";
import { useLanguage } from "@/components/providers/language-provider";

type BottomNavProps = {
  coupleId: string | null;
  userId: string;
  initialUnread: number;
  initialUnreadNotifications: number;
};

const navLinkDefs = [
  { href: "/dashboard", labelKey: "navHome" as const, icon: Home },
  { href: "/plans", labelKey: "navPlans" as const, icon: ListTodo },
  { href: "/memories", labelKey: "navFeed" as const, icon: Heart },
  { href: "/profile", labelKey: "navProfile" as const, icon: UserRound },
] as const;

export function BottomNav({ coupleId, userId, initialUnread, initialUnreadNotifications }: BottomNavProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useLanguage();
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const [isNavigating, startTransition] = useTransition();
  const [unreadBase, setUnreadBase] = useState(initialUnread);
  const [syncedInitialUnread, setSyncedInitialUnread] = useState(initialUnread);
  const [liveUnread, setLiveUnread] = useState(0);

  const isChatActive = pathname === "/chat";

  // A fresh server count (e.g. after router.refresh) replaces the local tally.
  if (initialUnread !== syncedInitialUnread) {
    setSyncedInitialUnread(initialUnread);
    setUnreadBase(initialUnread);
    setLiveUnread(0);
  }

  // Opening the chat reads everything, so the badge must not come back on leaving it.
  if (isChatActive && (unreadBase !== 0 || liveUnread !== 0)) {
    setUnreadBase(0);
    setLiveUnread(0);
  }

  const visibleUnread = isChatActive ? 0 : unreadBase + liveUnread;
  // The transition stays pending until the new route has rendered, including redirects
  // and back/forward navigation, so the progress bar can no longer get stuck.
  const activePath = isNavigating && pendingPath ? pendingPath : pathname;

  useEffect(() => {
    const prefetchMainTabs = () => {
      for (const link of navLinkDefs) {
        router.prefetch(link.href);
      }
    };

    if (typeof window.requestIdleCallback === "function") {
      const idleId = window.requestIdleCallback(prefetchMainTabs);
      return () => window.cancelIdleCallback(idleId);
    }

    const timeoutId = globalThis.setTimeout(prefetchMainTabs, 1500);
    return () => globalThis.clearTimeout(timeoutId);
  }, [router]);

  useEffect(() => {
    setAppBadgeCount(visibleUnread);
  }, [visibleUnread]);

  useEffect(() => {
    if (!coupleId || isChatActive) {
      return;
    }

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    // Realtime is not needed for the first paint; load the Supabase client afterwards.
    void import("@/lib/supabase/client").then(({ createClient }) => {
      if (cancelled) {
        return;
      }

      const supabase = createClient();
      const channel = supabase
        .channel(`nav-unread:${coupleId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "messages",
            filter: `couple_id=eq.${coupleId}`,
          },
          (payload: { new: Record<string, unknown> }) => {
            const row = payload.new as { sender_id: string };
            if (row.sender_id === userId) {
              return;
            }

            setLiveUnread((current) => current + 1);
          },
        )
        .subscribe();

      unsubscribe = () => {
        void supabase.removeChannel(channel);
      };
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [coupleId, isChatActive, userId]);

  function navigate(href: string) {
    if (pathname === href) {
      return;
    }

    setPendingPath(href);
    startTransition(() => {
      router.push(href);
    });
  }

  function isActive(href: string) {
    if (href === "/memories") {
      return activePath === href || activePath.startsWith("/memories/");
    }
    return activePath === href;
  }

  function renderLink(link: (typeof navLinkDefs)[number]) {
    const Icon = link.icon;
    const active = isActive(link.href);
    const label = t(link.labelKey);
    const badge = link.href === "/profile" ? initialUnreadNotifications : 0;

    return (
      <button
        aria-current={active ? "page" : undefined}
        className={`group relative flex min-h-14 min-w-14 flex-1 flex-col items-center justify-center gap-1 rounded-[1.25rem] ${
          active ? "text-accent" : "text-muted hover:text-foreground"
        }`}
        key={link.href}
        onClick={() => navigate(link.href)}
        type="button"
      >
        <span
          aria-hidden
          className={`absolute inset-x-1.5 inset-y-1 rounded-[1.1rem] bg-accent-soft transition-all duration-300 ease-[var(--ease-soft)] ${
            active ? "scale-100 opacity-100" : "scale-75 opacity-0"
          }`}
        />
        <Icon
          aria-hidden
          className={`relative size-[1.35rem] transition-transform duration-300 ${active ? "-translate-y-px" : ""}`}
          fill={active && link.href === "/memories" ? "currentColor" : "none"}
          strokeWidth={active ? 2.3 : 1.9}
        />
        <span className="relative text-[10px] font-semibold leading-none">{label}</span>
        {badge > 0 ? (
          <span className="absolute right-[22%] top-1.5 grid min-w-4 place-items-center rounded-full bg-badge-bg px-1 py-0.5 text-[10px] font-bold leading-none text-badge-text ring-2 ring-surface">
            {badge > 9 ? "9+" : badge}
          </span>
        ) : null}
      </button>
    );
  }

  const chatActive = isActive("/chat");

  return (
    <>
      {isNavigating ? (
        <div
          aria-hidden
          className="nav-progress fixed left-0 right-0 top-0 z-50 h-0.5 origin-left bg-accent"
        />
      ) : null}

      <nav
        aria-label="Main"
        className="nav-shell fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 items-center justify-between rounded-[1.75rem] p-1.5"
      >
        {navLinkDefs.slice(0, 2).map(renderLink)}

        <div className="flex flex-1 justify-center">
          <button
            aria-current={chatActive ? "page" : undefined}
            aria-label={t("navChat")}
            className={`btn-primary relative -my-5 grid size-[3.75rem] place-items-center rounded-[1.4rem] ring-[5px] ring-background ${
              chatActive ? "rotate-0" : ""
            }`}
            onClick={() => navigate("/chat")}
            type="button"
          >
            <MessageCircle aria-hidden className="size-7" fill={chatActive ? "currentColor" : "none"} strokeWidth={2} />
            {visibleUnread > 0 ? (
              <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-foreground px-1.5 py-0.5 text-[11px] font-bold leading-none text-background">
                {visibleUnread > 99 ? "99+" : visibleUnread}
              </span>
            ) : null}
          </button>
        </div>

        {navLinkDefs.slice(2).map(renderLink)}
      </nav>
    </>
  );
}
