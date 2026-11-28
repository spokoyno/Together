"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";

type BackLinkProps = {
  href?: string;
  label?: string;
  className?: string;
};

/** Pill-shaped "back" link used at the top of inner screens. */
export function BackLink({ href = "/dashboard", label, className = "" }: BackLinkProps) {
  const { t } = useLanguage();

  return (
    <Link
      className={`-ml-1 inline-flex min-h-10 items-center gap-1 rounded-full py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-muted surface-panel hover:text-foreground ${className}`.trim()}
      href={href}
    >
      <ChevronLeft aria-hidden className="size-5" />
      {label ?? t("backHome")}
    </Link>
  );
}
