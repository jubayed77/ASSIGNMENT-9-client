"use client";

import { useRouter } from "next/navigation";
import { Check, Crown, Lock, Star, X } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import {
  planConfig,
  isPremium,
  type PlanConfig,
  type PlanType,
} from "@/lib/planLimits";
import { useStripeCheckout, type CheckoutPlanType } from "@/lib/stripeCheckout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type ButtonState = {
  label: string;
  disabled: boolean;
  action: "signup" | "signin" | "subscribe" | "none";
};

function getButtonState(
  plan: PlanConfig,
  user: { role?: string | null; plan?: string | null; premium?: boolean | null } | null | undefined,
  loggedIn: boolean
): ButtonState {
  const role = (user?.role ?? "").toLowerCase();
  const isAdmin = role === "admin";
  const isMentor = role === "mentor";
  const isStudent = role === "student";
  const premium = isPremium(user);
  const isMatchingRole =
    plan.audience === "all" ||
    (plan.audience === "mentor" && isMentor) ||
    (plan.audience === "student" && isStudent);

  // Not logged in
  if (!loggedIn) {
    if (plan.type === "free") {
      return { label: "Get Started", disabled: false, action: "signup" };
    }
    return { label: "Sign in to Buy", disabled: false, action: "signin" };
  }

  // Admin — view only, all buttons disabled
  if (isAdmin) {
    if (plan.type === "free") {
      return { label: "Free Plan", disabled: true, action: "none" };
    }
    return { label: "View Only", disabled: true, action: "none" };
  }

  // Logged in — free plan card (current plan only when the user is actually free)
  if (plan.type === "free") {
    return premium
      ? { label: "Free Plan", disabled: true, action: "none" }
      : { label: "Your Current Plan", disabled: true, action: "none" };
  }

  // Logged in — pro cards, wrong role
  if (!isMatchingRole) {
    return {
      label: plan.audience === "mentor" ? "For Mentors Only" : "For Students Only",
      disabled: true,
      action: "none",
    };
  }

  // Logged in — matching role, already premium → their current plan
  if (premium) {
    return { label: "Current Plan ✓", disabled: true, action: "none" };
  }

  return { label: "Buy Lifetime Access", disabled: false, action: "subscribe" };
}

function PlanCrown() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-6 items-center justify-center rounded-full bg-amber-100 text-amber-600"
    >
      <Crown className="size-3.5" />
    </span>
  );
}

function PlanSkeletonCard({ highlighted }: { highlighted: boolean }) {
  return (
    <div
      className={`flex h-full flex-col justify-between rounded-2xl border bg-card p-6 shadow-sm ${
        highlighted ? "border-indigo-300" : "border-border/60"
      }`}
      aria-hidden="true"
    >
      <div className="space-y-4">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-9 w-32 rounded-lg" />
        <Skeleton className="h-4 w-full rounded" />
        <div className="space-y-2 pt-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-full rounded" />
          ))}
        </div>
      </div>
      <Skeleton className="mt-6 h-10 w-full rounded-full" />
    </div>
  );
}

function normalizeRole(role: string | null | undefined): "guest" | "student" | "mentor" | "admin" {
  const r = (role ?? "").trim().toLowerCase();
  if (r === "student") return "student";
  if (r === "mentor") return "mentor";
  if (r === "admin") return "admin";
  return "guest";
}

function visiblePlansForRole(role: "guest" | "student" | "mentor" | "admin", plans: PlanConfig[]): PlanConfig[] {
  if (role === "student") {
    return plans.filter((p) => p.type === "free" || p.type === "pro-student");
  }
  if (role === "mentor") {
    return plans.filter((p) => p.type === "free" || p.type === "pro-mentor");
  }
  // guest/admin: show all plans
  return plans;
}

export function PricingSection() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const loggedIn = Boolean(session);
  const role = normalizeRole(user?.role);
  const premiumUser = isPremium(user);

  // Guard against a stale module graph during dev hot-reload.
  const allPlans: PlanConfig[] = Array.isArray(planConfig) ? planConfig : [];
  const plans = visiblePlansForRole(role, allPlans);

  // Shared checkout logic — also used by <UpgradePlanModal />.
  const handleStripeCheckout = useStripeCheckout();

  function handleAction(state: ButtonState, planType: PlanType) {
    if (state.action === "signup") {
      router.push("/signup");
      return;
    }
    if (state.action === "signin") {
      router.push("/signin");
      return;
    }
    if (state.action === "subscribe") {
      handleStripeCheckout(planType as CheckoutPlanType);
    }
  }

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="w-full scroll-mt-20 bg-gradient-to-b from-indigo-50/50 via-white to-indigo-50/30 py-14"
    >
      <div className="mx-auto max-w-6xl px-4">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="pricing-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Choose Your Plan
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            One-time payment — pay once and keep lifetime access. No monthly
            bills, no renewals.
          </p>
        </div>

        {/* Already Pro? Tell the user up-front */}
        {!isPending && premiumUser ? (
          <div
            role="status"
            className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-700"
          >
            ✅ You are already on the Premium plan.
          </div>
        ) : null}

        {/* Cards */}
        <div
          className={`mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 ${
            plans.length > 2 ? "lg:grid-cols-3" : "lg:max-w-4xl lg:mx-auto"
          }`}
        >
          {isPending
            ? (plans.length > 0 ? plans : allPlans).map((plan) => (
                <PlanSkeletonCard key={plan.type} highlighted={plan.highlighted} />
              ))
            : plans.map((plan) => {
                const state = getButtonState(plan, user, loggedIn);
                const isPro = plan.type !== "free";
                const isCurrentPlan =
                  state.label === "Your Current Plan" ||
                  state.label === "Current Plan ✓";

                return (
                  <Card
                    key={plan.type}
                    className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-white py-0 shadow-sm ${
                      plan.highlighted
                        ? "border-indigo-400 ring-1 ring-indigo-200"
                        : isPro
                          ? "border-indigo-200"
                          : "border-border/60"
                    }`}
                  >
                    {/* Most Popular ribbon */}
                    {plan.badge ? (
                      <Badge className="absolute top-4 right-4 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1 text-[11px] font-semibold text-white shadow-md shadow-orange-500/25">
                        {plan.badge}
                      </Badge>
                    ) : null}

                    <CardHeader className="px-6 pt-6 pb-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-slate-900">
                          {plan.name}
                        </h3>
                        {plan.type === "pro-mentor" ? <PlanCrown /> : null}
                        {plan.type === "pro-student" ? (
                          <span
                            aria-hidden="true"
                            className="inline-flex size-6 items-center justify-center rounded-full bg-amber-100 text-amber-600"
                          >
                            <Star className="size-3.5 fill-amber-400 text-amber-400" />
                          </span>
                        ) : null}
                        {isCurrentPlan ? (
                          <Badge className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            Your Current Plan
                          </Badge>
                        ) : null}
                      </div>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {plan.description}
                      </p>

                      <div className="mt-4 flex items-baseline gap-1">
                        <span className="text-4xl font-extrabold text-slate-900">
                          ${plan.price}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {plan.period}
                        </span>
                      </div>
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col justify-between px-6 pt-5 pb-6">
                      {/* Features */}
                      <ul className="space-y-2.5">
                        {plan.features.map((feature) => (
                          <li key={feature.text} className="flex items-start gap-2">
                            {feature.included ? (
                              <Check
                                aria-hidden="true"
                                className="mt-0.5 size-4 shrink-0 text-emerald-600"
                              />
                            ) : (
                              <X
                                aria-hidden="true"
                                className="mt-0.5 size-4 shrink-0 text-slate-400"
                              />
                            )}
                            <span
                              className={`text-sm ${
                                feature.included
                                  ? "text-slate-700"
                                  : "text-slate-400 line-through"
                              }`}
                            >
                              {feature.text}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {/* CTA */}
                      <Button
                        type="button"
                        disabled={state.disabled}
                        onClick={() => handleAction(state, plan.type)}
                        aria-label={`${state.label} — ${plan.name} plan`}
                        className={
                          plan.highlighted && !state.disabled
                            ? "mt-6 h-11 w-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 font-semibold text-white shadow-lg shadow-orange-500/25 hover:from-amber-500 hover:to-orange-600"
                            : isPro && !state.disabled
                              ? "mt-6 h-11 w-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 font-semibold text-white shadow-lg shadow-orange-500/25 hover:from-amber-500 hover:to-orange-600"
                              : state.disabled
                                ? "mt-6 h-11 w-full rounded-full border border-border bg-background font-medium text-muted-foreground"
                                : "mt-6 h-11 w-full rounded-full border border-blue-500 bg-transparent font-medium text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                        }
                      >
                        {state.label}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
        </div>

        {/* Trust note */}
        <p className="mt-8 flex flex-wrap items-center justify-center gap-1.5 text-center text-xs text-muted-foreground sm:text-sm">
          <Lock aria-hidden="true" className="size-3.5 shrink-0" />
          Secure payment powered by Stripe · Pay once, use forever · No hidden fees
        </p>
      </div>
    </section>
  );
}

export default PricingSection;
