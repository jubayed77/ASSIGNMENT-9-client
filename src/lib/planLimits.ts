export const FREE_STUDENT_BOOKMARK_LIMIT = 2;
export const FREE_TUTOR_TUITION_LIMIT = 16;

// Pricing page display limits (Pro plans page copy)
export const FREE_TUTOR_LIMIT = 2;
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

export function isTutorRole(role?: string | null): boolean {
  const r = (role ?? "").toLowerCase();
  return r === "tutor" || r === "mentor";
}

// Student bookmark limit (free = 2, premium = unlimited)
export function canBookmark(user: PlanUser | null | undefined, currentCount: number): boolean {
  if (isPremium(user)) return true;
  return currentCount < FREE_STUDENT_BOOKMARK_LIMIT;
}

// Tutor tuition post limit (free = 16, premium = unlimited)
export function canPostTuition(user: PlanUser | null | undefined, currentCount: number): boolean {
  if (isPremium(user)) return true;
  return currentCount < FREE_TUTOR_TUITION_LIMIT;
}

export function bookmarkLimitText(user: PlanUser | null | undefined, currentCount: number): string {
  if (isPremium(user)) return `${currentCount} / Unlimited used`;
  return `${currentCount} / ${FREE_STUDENT_BOOKMARK_LIMIT} used`;
}

export function tuitionLimitText(user: PlanUser | null | undefined, currentCount: number): string {
  if (isPremium(user)) return `${currentCount} / Unlimited used`;
  return `${currentCount} / ${FREE_TUTOR_TUITION_LIMIT} used`;
}

export type PlanType = "free" | "pro-tutor" | "pro-student";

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
  audience: "tutor" | "student" | "all";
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
      { text: `Tutors: up to ${FREE_TUTOR_LIMIT} tuition posts`, included: true },
      { text: `Students: up to ${FREE_STUDENT_LIMIT} bookmarks`, included: true },
      { text: "Standard listing visibility", included: true },
      { text: "Verified / Premium badge", included: false },
      { text: "Priority listing & search boost", included: false },
      { text: "Advanced applicant management", included: false },
    ],
  },
  {
    type: "pro-tutor",
    name: "Pro Tutor",
    price: 15,
    period: "/lifetime",
    description: "One-time payment — lifetime access for tutors who want to grow faster.",
    audience: "tutor",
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
