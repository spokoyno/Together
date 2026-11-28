"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useLanguage } from "@/components/providers/language-provider";

type ChatPageHeaderProps = {
  partnerDisplayName: string;
  partnerAvatarUrl: string | null;
};

export function ChatPageHeader({ partnerDisplayName, partnerAvatarUrl }: ChatPageHeaderProps) {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-10 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <Link
        className="group flex items-center gap-3 rounded-[1.4rem] p-1.5 pr-3 transition-colors hover:bg-surface/60"
        href="/profile/partner"
      >
        <div className="rounded-full p-[2px] [background:linear-gradient(135deg,var(--accent),var(--accent-2))]">
          <div className="rounded-full ring-2 ring-chat-bg">
            <UserAvatar imageUrl={partnerAvatarUrl} name={partnerDisplayName} size="sm" />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl leading-tight">{partnerDisplayName}</h1>
          <p className="text-xs font-medium text-muted">{t("chatPartnerProfile")}</p>
        </div>
        <ChevronRight
          aria-hidden
          className="size-4 text-muted transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </header>
  );
}
