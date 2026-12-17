import type {
  PlanConfig,
  PlanFeature,
  PlanType,
  PlanUser,
  UpgradeRole,
} from "@/types/plan";

// Single source of truth for free-plan limits.
export const FREE_STUDENT_BOOKMARK_LIMIT = 2;
export const FREE_MENTOR_TUITION_LIMIT = 2;

// Backward-compatible aliases (keep values identical to the canonical limits).
export const FREE_MENTOR_LIMIT = FREE_MENTOR_TUITION_LIMIT;
export const FREE_STUDENT_LIMIT = FREE_STUDENT_BOOKMARK_LIMIT;

// Re-export shared plan types for existing imports.
export type { PlanConfig, PlanFeature, PlanType, PlanUser, UpgradeRole };

// Returns true when the user has an active Pro/premium plan.
export function isPremium(user?: PlanUser | null): boolean {
  return user?.plan === "pro" || user?.premium === true;
}

// Returns the normalized plan name.
export function getPlan(user?: PlanUser | null): "free" | "pro" {
  return isPremium(user) ? "pro" : "free";
}

// Returns true when the role is a student.
export function isStudentRole(role?: string | null): boolean {
  return (role ?? "").toLowerCase() === "student";
}

// Returns true when the role is a mentor.
export function isMentorRole(role?: string | null): boolean {
  return (role ?? "").toLowerCase() === "mentor";
}

// Checks whether a student can save/bookmark another tuition.
export function canBookmark(
  user: PlanUser | null | undefined,
  currentCount: number
): boolean {
  if (isPremium(user)) return true;
  return currentCount < FREE_STUDENT_BOOKMARK_LIMIT;
}

// Checks whether a mentor can post another tuition.
export function canPostTuition(
  user: PlanUser | null | undefined,
  currentCount: number
): boolean {
  if (isPremium(user)) return true;
  return currentCount < FREE_MENTOR_TUITION_LIMIT;
}

// Formats bookmark usage text for UI labels.
export function bookmarkLimitText(
  user: PlanUser | null | undefined,
  currentCount: number
): string {
  if (isPremium(user)) return `${currentCount} / Unlimited used`;
  return `${currentCount} / ${FREE_STUDENT_BOOKMARK_LIMIT} used`;
}

// Formats tuition-post usage text for UI labels.
export function tuitionLimitText(
  user: PlanUser | null | undefined,
  currentCount: number
): string {
  if (isPremium(user)) return `${currentCount} / Unlimited used`;
  return `${currentCount} / ${FREE_MENTOR_TUITION_LIMIT} used`;
}

// Plan cards shown on the pricing page. All limit text uses constants above.
export const planConfig: PlanConfig[] = [
  {
    type: "free",
    name: "Free",
    price: 0,
    period: "/forever",
    description: "Start for free — no card required.",
    audience: "all",
    highlighted: false,
    features: [
      { text: `Mentors: up to ${FREE_MENTOR_TUITION_LIMIT} tuition posts`, included: true },
      { text: `Students: up to ${FREE_STUDENT_BOOKMARK_LIMIT} bookmarks`, included: true },
      { text: "Standard listing visibility", included: true },
      { text: "Verified / Premium badge", included: false },
      { text: "Priority listing & search boost", included: false },
      { text: "Advanced applicant management", included: false },
    ],
  },
  {
    type: "pro-mentor",
    name: "Pro Mentor",
    price: 15,
    period: "/lifetime",
    description:
      "One-time payment — lifetime access for mentors who want to grow faster.",
    audience: "mentor",
    highlighted: true,
    badge: "Most Popular",
    features: [
      { text: "One-time payment, no renewals", included: true },
      { text: "Unlimited tuition posts", included: true },
      { text: "Verified Pro Badge on profile & posts", included: true },
      { text: "Priority listing / search boost", included: true },
      { text: "Advanced applicant management", included: true },
      { text: "Standard listing visibility", included: true },
      { text: `Limited to ${FREE_MENTOR_TUITION_LIMIT} posts`, included: false },
    ],
  },
  {
    type: "pro-student",
    name: "Pro Student",
    price: 10,
    period: "/lifetime",
    description:
      "One-time payment — lifetime access for students who want first access.",
    audience: "student",
    highlighted: false,
    features: [
      { text: "One-time payment, no renewals", included: true },
      { text: "Unlimited bookmarks / saved tuitions", included: true },
      { text: "Priority booking & applications", included: true },
      { text: "Premium Badge on profile", included: true },
      { text: "Early access to new tuitions", included: true },
      { text: `Limited to ${FREE_STUDENT_BOOKMARK_LIMIT} bookmarks`, included: false },
      { text: "Priority listing / search boost", included: false },
    ],
  },
];

// Finds a plan config by type and throws when config is missing.
function planByType(type: PlanType): PlanConfig {
  const found = planConfig.find((plan) => plan.type === type);
  if (!found) {
    throw new Error(`Missing plan config for "${type}"`);
  }
  return found;
}

// Plan config lookup by plan type.
export const PLANS: Record<PlanType, PlanConfig> = {
  free: planByType("free"),
  "pro-mentor": planByType("pro-mentor"),
  "pro-student": planByType("pro-student"),
};

// Maps a user role to the matching Pro plan type.
export function proPlanTypeForRole(role: UpgradeRole): "pro-mentor" | "pro-student" {
  return role === "mentor" ? "pro-mentor" : "pro-student";
}

// Feature comparison shown in the upgrade modal.
export const UPGRADE_MODAL_FEATURES: Record<
  UpgradeRole,
  { free: PlanFeature[]; pro: PlanFeature[] }
> = {
  student: {
    free: [
      { text: `Up to ${FREE_STUDENT_BOOKMARK_LIMIT} bookmarks`, included: true },
      { text: "Standard visibility", included: true },
      { text: "No Premium badge", included: false },
    ],
    pro: [
      { text: "Unlimited bookmarks", included: true },
      { text: "Priority booking", included: true },
      { text: "Premium badge on profile", included: true },
    ],
  },
  mentor: {
    free: [
      { text: `Up to ${FREE_MENTOR_TUITION_LIMIT} tuition posts`, included: true },
      { text: "Standard listing", included: true },
      { text: "No Verified badge", included: false },
    ],
    pro: [
      { text: "Unlimited tuition posts", included: true },
      { text: "Verified Pro badge", included: true },
      { text: "Priority listing & search boost", included: true },
    ],
  },
};
