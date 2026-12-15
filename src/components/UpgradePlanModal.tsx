"use client";

import { useRouter } from "next/navigation";
import { Check, Crown, Star, X } from "lucide-react";

import {
  PLANS,
  UPGRADE_MODAL_FEATURES,
  proPlanTypeForRole,
  type PlanFeature,
} from "@/lib/planLimits";
import { useStripeCheckout } from "@/lib/stripeCheckout";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type UpgradePlanModalProps = {
  /** Controlled open state. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Which audience is seeing the popup — picks the matching Pro plan. */
  role: "student" | "mentor";
  currentPlan: "free" | "pro";
  /** Free-plan limit for this role (2 bookmarks / 16 tuition posts). */
  limit: number;
  /** How many the user has already used. */
  usedCount: number;
};

const CTA_ACTIVE =
  "mt-4 h-10 w-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 font-semibold text-white shadow-lg shadow-orange-500/25 hover:from-amber-500 hover:to-orange-600";

const CTA_DISABLED =
  "mt-4 h-10 w-full rounded-full border border-border bg-background font-medium text-muted-foreground";

const BADGE_CURRENT =
  "border border-border bg-muted px-2.5 text-slate-600";

const BADGE_RECOMMENDED =
  "bg-gradient-to-r from-amber-400 to-orange-500 px-2.5 text-white shadow-md shadow-orange-500/25";

function FeatureRow({ feature }: { feature: PlanFeature }) {
  return (
    <li className="flex items-start gap-2">
      {feature.included ? (
        <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-600" />
      ) : (
        <X aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-slate-400" />
      )}
      <span
        className={cn(
          "text-sm",
          feature.included ? "text-slate-700" : "text-slate-400 line-through"
        )}
      >
        {feature.text}
      </span>
    </li>
  );
}

/**
 * Quick-upgrade popup shown when a Free Student hits the bookmark limit or a
 * Free Mentor hits the tuition-post limit. Reuses the shared plan data from
 * `lib/planLimits.ts` and the shared Stripe checkout handler from
 * `lib/stripeCheckout.ts` — the same two sources the /pricing page uses.
 */
export function UpgradePlanModal({
  open,
  onOpenChange,
  role,
  currentPlan,
  limit,
  usedCount,
}: UpgradePlanModalProps) {
  const router = useRouter();
  const handleStripeCheckout = useStripeCheckout();

  const freePlan = PLANS.free;
  const proPlanType = proPlanTypeForRole(role);
  const proPlan = PLANS[proPlanType];
  const features = UPGRADE_MODAL_FEATURES[role];

  const freeIsCurrent = currentPlan === "free";
  const proIsCurrent = currentPlan === "pro";

  function handleSubscribe() {
    // Shared handler (same as /pricing) → toast + TODO: Stripe Checkout API call.
    handleStripeCheckout(proPlanType);
    onOpenChange(false);
  }

  function handleComparePlans() {
    onOpenChange(false);
    router.push("/pricing");
  }

  const cards = [
    {
      key: "free" as const,
      name: freePlan.name,
      price: freePlan.price,
      period: freePlan.period,
      highlighted: false,
      icon: null,
      badgeLabel: freeIsCurrent ? "Current Plan" : null,
      badgeClassName: BADGE_CURRENT,
      features: features.free,
      ctaLabel: freeIsCurrent ? "Current Plan" : "Free Plan",
      ctaDisabled: true,
      ctaClassName: CTA_DISABLED,
      onClick: () => {},
    },
    {
      key: "pro" as const,
      name: proPlan.name,
      price: proPlan.price,
      period: proPlan.period,
      highlighted: true,
      icon:
        proPlanType === "pro-mentor" ? (
          <Crown aria-hidden="true" className="size-4 text-amber-500" />
        ) : (
          <Star aria-hidden="true" className="size-4 fill-amber-400 text-amber-400" />
        ),
      badgeLabel: proIsCurrent ? "Current Plan" : "Recommended",
      badgeClassName: proIsCurrent ? BADGE_CURRENT : BADGE_RECOMMENDED,
      features: features.pro,
      ctaLabel: proIsCurrent ? "Current Plan" : "Subscribe with Stripe",
      ctaDisabled: proIsCurrent,
      ctaClassName: proIsCurrent ? CTA_DISABLED : CTA_ACTIVE,
      onClick: handleSubscribe,
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-lg">
        {/* Header */}
        <DialogHeader className="gap-2 bg-gradient-to-r from-amber-50 via-white to-orange-50 px-5 pt-5 pb-4 pr-12 text-left">
          <span
            aria-hidden="true"
            className="inline-flex size-9 items-center justify-center rounded-full bg-amber-100 text-amber-600"
          >
            <Crown className="size-5" />
          </span>
          <DialogTitle className="text-lg leading-snug font-bold text-slate-900">
            Upgrade to Premium
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-600">
            You&apos;ve reached the Free plan limit ({usedCount}/{limit}). Upgrade
            to Pro for unlimited access.
          </DialogDescription>
        </DialogHeader>

        {/* Plan cards — 1 col mobile, 2 col desktop, equal heights */}
        <div className="grid grid-cols-1 gap-3 px-5 pb-4 sm:grid-cols-2">
          {cards.map((card) => (
            <Card
              key={card.key}
              className={cn(
                "h-full flex-col justify-between rounded-2xl border bg-white py-4 shadow-sm",
                card.highlighted
                  ? "border-amber-300 ring-1 ring-amber-200"
                  : "border-border/60"
              )}
            >
              <CardHeader className="gap-1.5 px-4 pt-4 pb-0">
                {card.badgeLabel ? (
                  <Badge variant="outline" className={cn("w-fit", card.badgeClassName)}>
                    {card.badgeLabel}
                  </Badge>
                ) : null}

                <div className="flex items-center gap-1.5">
                  <h3 className="text-base font-bold text-slate-900">{card.name}</h3>
                  {card.icon}
                </div>

                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900">
                    ${card.price}
                  </span>
                  <span className="text-xs text-muted-foreground">{card.period}</span>
                </div>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col justify-between px-4 pt-3">
                <ul className="space-y-2">
                  {card.features.map((feature) => (
                    <FeatureRow key={feature.text} feature={feature} />
                  ))}
                </ul>

                <Button
                  type="button"
                  disabled={card.ctaDisabled}
                  onClick={card.onClick}
                  aria-label={`${card.ctaLabel} — ${card.name} plan`}
                  className={card.ctaClassName}
                >
                  {card.ctaLabel}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-3 border-t border-border/60 bg-muted/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <button
              type="button"
              onClick={handleComparePlans}
              className="text-xs font-medium text-indigo-600 transition-colors hover:text-indigo-800 hover:underline"
            >
              Compare all plans →
            </button>
            <p className="text-[11px] text-muted-foreground">
              🔒 Secure payment powered by Stripe · Instant activation
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="h-9 shrink-0 rounded-full px-4 text-slate-600 hover:text-slate-900"
          >
            Maybe Later
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default UpgradePlanModal;
