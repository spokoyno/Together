"use client";

import { BackLink } from "@/components/ui/back-link";
import { useLanguage } from "@/components/providers/language-provider";
import type { MessageKey } from "@/lib/i18n/messages";

type HubPanelHeaderProps = {
  titleKey: MessageKey;
  subtitleKey?: MessageKey;
};

export function HubPanelHeader({ titleKey, subtitleKey }: HubPanelHeaderProps) {
  const { t } = useLanguage();

  return (
    <header className="mb-6">
      <BackLink className="mb-5" />
      <h1 className="text-[2rem] leading-tight">{t(titleKey)}</h1>
      {subtitleKey ? <p className="mt-1.5 text-sm text-muted">{t(subtitleKey)}</p> : null}
    </header>
  );
}
