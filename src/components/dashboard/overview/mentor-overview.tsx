"use client";

import { OverviewContent } from "./overview-shell";
import type { OverviewUser } from "./types";
import { firstName, useMentorOverview } from "./use-overview";

type MentorOverviewProps = {
  user: OverviewUser;
};

/** Mentor dashboard summary — only the signed-in mentor's posts/applications. */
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
    </div>
  );
}
