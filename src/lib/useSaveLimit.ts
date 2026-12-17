import {
  FREE_STUDENT_BOOKMARK_LIMIT,
  isPremium as checkPremium,
  type PlanUser,
} from "@/lib/planLimits";

export type UseSaveLimitArgs = {
  savedCount: number;
  user?: PlanUser | null;
};

export function useSaveLimit({ savedCount, user }: UseSaveLimitArgs) {
  const isPremium = checkPremium(user);
  const isFree = !isPremium;
  const limit = isPremium ? null : FREE_STUDENT_BOOKMARK_LIMIT;

  const isAtLimit = isFree && savedCount >= FREE_STUDENT_BOOKMARK_LIMIT;
  const canSave = isPremium || savedCount < FREE_STUDENT_BOOKMARK_LIMIT;
  const remaining = isPremium ? Infinity : Math.max(0, FREE_STUDENT_BOOKMARK_LIMIT - savedCount);

  const counterText = isPremium
    ? `Saved: ${savedCount} (Pro)`
    : `Saved: ${savedCount}/${FREE_STUDENT_BOOKMARK_LIMIT} (Free Plan)`;

  return {
    isFree,
    isPremium,
    savedCount,
    limit,
    isAtLimit,
    canSave,
    remaining,
    counterText,
    maxFree: FREE_STUDENT_BOOKMARK_LIMIT,
  };
}
