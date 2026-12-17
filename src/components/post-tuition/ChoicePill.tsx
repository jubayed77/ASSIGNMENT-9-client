import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type ChoicePillProps = {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
};

// mode/tuition type select করার pill button
export function ChoicePill({ active, onClick, children }: ChoicePillProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex h-10 items-center justify-center rounded-lg border text-sm font-medium transition-colors",
        active
          ? "border-indigo-400 bg-indigo-400 text-white shadow-sm hover:bg-indigo-50 dark:bg-accent/300"
          : "border-input bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}
