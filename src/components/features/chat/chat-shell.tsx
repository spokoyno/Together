"use client";

import { useState } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { ChatPanel } from "@/components/features/chat/chat-panel";
import { ChatPersonalPanel } from "@/components/features/chat/chat-personal-panel";
import type { ChatMessage, ChatNote, ChatSavedMessage } from "@/types/domain";

type ChatTab = "chat" | "personal";

type ChatShellProps = {
  coupleId: string;
  userId: string;
  partnerName: string;
  initialMessages: ChatMessage[];
  initialHasMore: boolean;
  initialSavedIds: string[];
  initialSavedMessages: ChatSavedMessage[];
  initialNotes: ChatNote[];
  initialMediaMessages: ChatMessage[];
};

export function ChatShell({
  coupleId,
  userId,
  partnerName,
  initialMessages,
  initialHasMore,
  initialSavedIds,
  initialSavedMessages,
  initialNotes,
  initialMediaMessages,
}: ChatShellProps) {
  const [tab, setTab] = useState<ChatTab>("chat");
  const [savedIds, setSavedIds] = useState(() => new Set(initialSavedIds));
  const [savedMessages, setSavedMessages] = useState(initialSavedMessages);
  const [notes, setNotes] = useState(initialNotes);
  const { t } = useLanguage();

  function handleSavedChange(messageId: string, saved: boolean, message?: ChatMessage) {
    setSavedIds((current) => {
      const next = new Set(current);
      if (saved) {
        next.add(messageId);
      } else {
        next.delete(messageId);
      }
      return next;
    });

    if (saved && message) {
      setSavedMessages((current) => {
        if (current.some((item) => item.id === messageId)) {
          return current;
        }
        return [{ ...message, savedAt: new Date().toISOString() }, ...current];
      });
      return;
    }

    setSavedMessages((current) => current.filter((item) => item.id !== messageId));
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-border/70 px-4 pb-3">
        <div className="flex gap-1 rounded-full surface-input p-1">
          <button
            className={`flex-1 rounded-full px-3 py-2 text-sm font-semibold transition-colors ${
              tab === "chat"
                ? "bg-surface-elevated text-foreground shadow-[0_4px_14px_-6px_var(--shadow),inset_0_1px_0_rgb(255_255_255/0.06)]"
                : "text-muted hover:text-foreground"
            }`}
            onClick={() => setTab("chat")}
            type="button"
          >
            {t("chatTitle")}
          </button>
          <button
            className={`flex-1 rounded-full px-3 py-2 text-sm font-semibold transition-colors ${
              tab === "personal"
                ? "bg-surface-elevated text-foreground shadow-[0_4px_14px_-6px_var(--shadow),inset_0_1px_0_rgb(255_255_255/0.06)]"
                : "text-muted hover:text-foreground"
            }`}
            onClick={() => setTab("personal")}
            type="button"
          >
            {t("chatPersonal")}
          </button>
        </div>
      </div>

      {tab === "chat" ? (
        <ChatPanel
          coupleId={coupleId}
          initialHasMore={initialHasMore}
          initialMessages={initialMessages}
          onNoteCreated={(note) => setNotes((current) => [note, ...current])}
          onSavedChange={handleSavedChange}
          partnerName={partnerName}
          savedIds={savedIds}
          userId={userId}
        />
      ) : (
        <ChatPersonalPanel
          mediaMessages={initialMediaMessages}
          notes={notes}
          onNotesChange={setNotes}
          onSavedChange={handleSavedChange}
          partnerName={partnerName}
          savedMessages={savedMessages}
          userId={userId}
        />
      )}
    </div>
  );
}
