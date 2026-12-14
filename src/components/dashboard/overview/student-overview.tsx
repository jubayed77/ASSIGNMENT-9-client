"use client";

import { OverviewContent } from "./overview-shell";
import { TransactionsSection } from "./transactions-section";
import type { OverviewUser } from "./types";
import { firstName, useStudentOverview } from "./use-overview";

type StudentOverviewProps = {
  user: OverviewUser;
};

/** Student dashboard summary — empty until the student has applications. */
export function StudentOverview({ user }: StudentOverviewProps) {
  const { stats, loading, error, reload } = useStudentOverview(user);

  return (
    <div className="w-full">
      <OverviewContent
        title={`Welcome back, ${firstName(user.name)}`}
        stats={stats}
        loading={loading}
        error={error}
        onRetry={reload}
      />

      <TransactionsSection
        title="Recent Transactions"
        description="Your recent transaction history will appear here."
      />
    </div>
  );
}
