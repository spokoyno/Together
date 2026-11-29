import { Heart, type LucideIcon } from "lucide-react";

type EmptyStateProps = {
  title: string;
  description: string;
  icon?: LucideIcon;
};

export function EmptyState({ title, description, icon: Icon = Heart }: EmptyStateProps) {
  return (
    <div className="relative overflow-hidden rounded-[1.75rem] border border-dashed border-border px-6 py-9 text-center">
      <div className="relative mx-auto grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent">
        <Icon aria-hidden className="size-5" />
      </div>
      <p className="relative mt-4 font-display text-lg font-semibold">{title}</p>
      <p className="relative mx-auto mt-1.5 max-w-[26ch] text-sm leading-6 text-muted">{description}</p>
    </div>
  );
}
