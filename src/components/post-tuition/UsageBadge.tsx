import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type UsageBadgeProps = {
  isLoading: boolean;
  isPremium: boolean;
  count: number;
  limit: number;
};

// usage badge (Unlimited / X/2 used / loading)
export function UsageBadge({
  isLoading,
  isPremium,
  count,
  limit,
}: UsageBadgeProps) {
  const limitReached = !isPremium && count >= limit;

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">Usage</span>
      <Badge
        className={cn(
          "h-6 rounded-full px-3 text-xs font-semibold",
          isLoading
            ? "bg-muted text-muted-foreground"
            : isPremium
              ? "bg-emerald-100 text-emerald-700"
              : limitReached
                ? "bg-red-100 text-red-700"
                : "bg-indigo-100 text-indigo-700"
        )}
      >
        {isLoading
          ? "..."
          : isPremium
            ? "Unlimited"
            : `${count} / ${limit} used`}
      </Badge>
    </div>
  );
}
