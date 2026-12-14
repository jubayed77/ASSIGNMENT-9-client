"use client";

import { OverviewContent } from "./overview-shell";
import type { OverviewUser } from "./types";
import { firstName, useMentorOverview } from "./use-overview";

type MentorOverviewProps = {
  user: OverviewUser;
};

/** Tutor dashboard summary — only the signed-in tutor's posts/applications. */
export function MentorOverview({ user }: MentorOverviewProps) {
  const { stats, loading, error, reload } = useMentorOverview(user);

  return (
    <OverviewContent
      title={`Welcome back, ${firstName(user.name)}`}
      stats={stats}
      loading={loading}
      error={error}
      onRetry={reload}
    />
  );
}
