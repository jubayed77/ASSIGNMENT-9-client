export const FREE_STUDENT_BOOKMARK_LIMIT = 2;
export const FREE_MENTOR_TUITION_LIMIT = 16;

// Pricing page display limits (Pro plans page copy)
export const FREE_MENTOR_LIMIT = 2;
export const FREE_STUDENT_LIMIT = 5;

export type PlanUser = {
  role?: string | null;
  plan?: "free" | "pro" | string | null;
  premium?: boolean | null;
};

// Treat plan === "pro" as Premium. Also support existing `premium` boolean.
export function isPremium(user?: PlanUser | null): boolean {
  return user?.plan === "pro" || user?.premium === true;
}

export function getPlan(user?: PlanUser | null): "free" | "pro" {
  return isPremium(user) ? "pro" : "free";
}

export function isStudentRole(role?: string | null): boolean {
  return (role ?? "").toLowerCase() === "student";
}

export function isMentorRole(role?: string | null): boolean {
  const r = (role ?? "").toLowerCase();
  return r === "tutor" || r === "mentor";
}

// Student bookmark limit (free = 2, premium = unlimited)
export function canBookmark(user: PlanUser | null | undefined, currentCount: number): boolean {
  if (isPremium(user)) return true;
  return currentCount < FREE_STUDENT_BOOKMARK_LIMIT;
}

// Mentor tuition post limit (free = 16, premium = unlimited)
export function canPostTuition(user: PlanUser | null | undefined, currentCount: number): boolean {
  if (isPremium(user)) return true;
  return currentCount < FREE_MENTOR_TUITION_LIMIT;
}

export function bookmarkLimitText(user: PlanUser | null | undefined, currentCount: number): string {
  if (isPremium(user)) return `${currentCount} / Unlimited used`;
  return `${currentCount} / ${FREE_STUDENT_BOOKMARK_LIMIT} used`;
}

export function tuitionLimitText(user: PlanUser | null | undefined, currentCount: number): string {
  if (isPremium(user)) return `${currentCount} / Unlimited used`;
  return `${currentCount} / ${FREE_MENTOR_TUITION_LIMIT} used`;
}

export type PlanType = "free" | "pro-mentor" | "pro-student";

export type PlanFeature = {
  text: string;
  included: boolean;
};

export type PlanConfig = {
  type: PlanType;
  name: string;
  price: number;
  period: string;
  description: string;
  audience: "mentor" | "student" | "all";
  highlighted: boolean;
  badge?: string;
  features: PlanFeature[];
};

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
      { text: `Mentors: up to ${FREE_MENTOR_LIMIT} tuition posts`, included: true },
      { text: `Students: up to ${FREE_STUDENT_LIMIT} bookmarks`, included: true },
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
    description: "One-time payment — lifetime access for mentors who want to grow faster.",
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
      { text: "Monthly limit on posts", included: false },
    ],
  },
  {
    type: "pro-student",
    name: "Pro Student",
    price: 10,
    period: "/lifetime",
    description: "One-time payment — lifetime access for students who want first access.",
    audience: "student",
    highlighted: false,
    features: [
      { text: "One-time payment, no renewals", included: true },
      { text: "Unlimited bookmarks / saved tuitions", included: true },
      { text: "Priority booking & applications", included: true },
      { text: "Premium Badge on profile", included: true },
      { text: "Early access to new tuitions", included: true },
      { text: "Bookmark limit of 5", included: false },
      { text: "Priority listing / search boost", included: false },
    ],
  },
];

// ─── Shared plan lookup ──────────────────────────────────────────────
// Single source of truth for plan names/prices/features. Both the /pricing
// page (via `planConfig`) and <UpgradePlanModal /> (via `PLANS`) read from
// here, so a price change only ever happens in one place.

function planByType(type: PlanType): PlanConfig {
  const found = planConfig.find((plan) => plan.type === type);
  if (!found) throw new Error(`Missing plan config for "${type}"`);
  return found;
}

export const PLANS: Record<PlanType, PlanConfig> = {
  free: planByType("free"),
  "pro-mentor": planByType("pro-mentor"),
  "pro-student": planByType("pro-student"),
};

// ─── Upgrade modal data ──────────────────────────────────────────────
export type UpgradeRole = "student" | "mentor";

/** Which Pro plan a role upgrades to. */
export function proPlanTypeForRole(role: UpgradeRole): "pro-mentor" | "pro-student" {
  return role === "mentor" ? "pro-mentor" : "pro-student";
}

/**
 * Short feature lists shown inside the <UpgradePlanModal /> plan cards.
 * Deliberately trimmed down from `planConfig` so the popup stays scannable.
 */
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
