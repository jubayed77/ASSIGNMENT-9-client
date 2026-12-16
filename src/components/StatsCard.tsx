import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";

type StatsCardProps = {
  /** Small label above the value (e.g. "Mentors"). */
  label: string;
  /** Big number / text. */
  value: string;
  /** Optional small line under the value. */
  hint?: string;
  /** Extra node (icon) shown before the value. */
  icon?: ReactNode;
};

/** Simple stat card used on the home page and dashboards. */
export function StatsCard({ label, value, hint, icon }: StatsCardProps) {
  return (
    <Card className="rounded-2xl border border-indigo-100 bg-white shadow-sm">
      <CardContent className="flex flex-col items-center px-4 py-6 text-center">
        <p className="text-xs font-medium text-indigo-500">{label}</p>
        <p className="mt-2 flex items-center gap-1.5 text-2xl font-extrabold text-indigo-600">
          {icon}
          <span>{value}</span>
        </p>
        {hint ? (
          <p className="mt-1 text-[11px] text-slate-500">{hint}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default StatsCard;
