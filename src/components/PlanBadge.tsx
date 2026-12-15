import { Crown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getPlan, type PlanUser } from "@/lib/planLimits";

type PlanBadgeProps = {
  plan?: PlanUser["plan"];
  user?: PlanUser | null;
  className?: string;
};

// Shows "Premium" badge for pro/premium users. Returns null for free users.
export function PlanBadge({ plan, user, className }: PlanBadgeProps) {
  const resolvedPlan = plan ?? getPlan(user);

  if (resolvedPlan !== "pro") return null;

  return (
    <Badge
      className={cn(
        "gap-1 border-amber-300 bg-amber-400 text-black hover:bg-amber-400",
        className
      )}
    >
      <Crown className="size-3.5" />
      Premium
    </Badge>
  );
}

export default PlanBadge;
