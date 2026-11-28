"use client";

import { Heart } from "lucide-react";
import { AuthForm } from "@/components/features/auth/auth-form";
import { useLanguage } from "@/components/providers/language-provider";

type AuthPageIntroProps = {
  initialError?: string | null;
  initialMode?: "signup" | "signin";
  nextPath: string;
};

/** Two overlapping rings with a heart where they meet: the app's mark. */
function TogetherMark() {
  return (
    <div aria-hidden className="relative h-20 w-32">
      <div className="absolute left-0 top-0 size-20 rounded-full border-[3px] border-accent/80 bg-accent/10 shadow-[0_0_40px_-6px_var(--glow)]" />
      <div className="absolute right-0 top-0 size-20 rounded-full border-[3px] border-accent-2/80 bg-accent-2/10" />
      <div className="absolute left-1/2 top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent-fill text-on-accent shadow-lg">
        <Heart className="heartbeat size-4 fill-current" />
      </div>
    </div>
  );
}

export function AuthPageIntro({ initialError, initialMode, nextPath }: AuthPageIntroProps) {
  const { t } = useLanguage();
  const resolvedError =
    initialError === "callback" ? t("authCallbackError") : initialError ?? null;

  return (
    <div className="stagger">
      <div className="flex flex-col items-center pt-6 text-center" style={{ "--i": 0 } as React.CSSProperties}>
        <TogetherMark />
        <p className="mt-6 font-display text-sm font-semibold italic tracking-wide text-accent">Together</p>
        <h1 className="mt-2 text-balance text-[2.25rem] leading-[1.1]">{t("authTitle")}</h1>
        <p className="mt-3 max-w-[32ch] text-balance leading-7 text-muted">{t("authSubtitle")}</p>
      </div>

      <div className="mt-8 rounded-[2rem] surface-card p-5" style={{ "--i": 1 } as React.CSSProperties}>
        <AuthForm initialError={resolvedError} initialMode={initialMode} nextPath={nextPath} />
      </div>
    </div>
  );
}
