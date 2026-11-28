"use client";

import { useEffect, type FormEventHandler, type MouseEventHandler, type ReactNode } from "react";

type ModalSheetProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  as?: "div" | "form";
  onSubmit?: FormEventHandler<HTMLFormElement>;
};

/** Bottom sheet: slides up over a blurred backdrop, closes on backdrop tap or Escape. */
export function ModalSheet({
  open,
  onClose,
  children,
  className = "",
  as = "div",
  onSubmit,
}: ModalSheetProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const stopPropagation: MouseEventHandler = (event) => {
    event.stopPropagation();
  };

  const panelClassName =
    `sheet-panel relative mx-auto max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] surface-card px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-7 ${className}`.trim();

  const handle = (
    <span
      aria-hidden
      className="absolute left-1/2 top-2.5 h-1 w-10 -translate-x-1/2 rounded-full bg-foreground/15"
    />
  );

  return (
    <div
      aria-modal="true"
      className="sheet-backdrop fixed inset-0 z-50 flex items-end bg-black/55 backdrop-blur-[3px]"
      onClick={onClose}
      role="dialog"
    >
      {as === "form" ? (
        <form className={panelClassName} onClick={stopPropagation} onSubmit={onSubmit}>
          {handle}
          {children}
        </form>
      ) : (
        <div className={panelClassName} onClick={stopPropagation}>
          {handle}
          {children}
        </div>
      )}
    </div>
  );
}
