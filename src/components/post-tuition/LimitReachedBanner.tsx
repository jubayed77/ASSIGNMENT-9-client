import { Crown } from "lucide-react";

import { Button } from "@/components/ui/button";

type LimitReachedBannerProps = {
  count: number;
  limit: number;
  onUpgrade: () => void;
};

// free limit শেষ হলে red banner দেখায়
export function LimitReachedBanner({
  count,
  limit,
  onUpgrade,
}: LimitReachedBannerProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
      <p>
        Your free post limit is finished ({count}/{limit}). Pay to upgrade to Premium.
      </p>
      <Button
        type="button"
        onClick={onUpgrade}
        className="h-9 shrink-0 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-4 font-semibold text-white shadow-md shadow-orange-500/25 hover:from-amber-500 hover:to-orange-600"
      >
        <Crown data-icon="inline-start" />
        Upgrade to Premium
      </Button>
    </div>
  );
}
