"use client";

import { OverviewContent } from "./overview-shell";
import { TransactionsSection } from "./transactions-section";
import type { OverviewUser } from "./types";
import { firstName, useMentorOverview } from "./use-overview";

type MentorOverviewProps = {
  user: OverviewUser;
};

/** Tutor dashboard summary — only the signed-in tutor's posts/applications. */
export function MentorOverview({ user }: MentorOverviewProps) {
  const { stats, loading, error, reload } = useMentorOverview(user);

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
