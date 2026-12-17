// Shared plan and role types used by both UI and limit checks.

export type UpgradeRole = "student" | "mentor";

export type PlanType = "free" | "pro-mentor" | "pro-student";

export type PlanUser = {
  role?: string | null;
  plan?: "free" | "pro" | string | null;
  premium?: boolean | null;
};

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
