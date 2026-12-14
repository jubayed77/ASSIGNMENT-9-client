"use client";

import { OverviewContent } from "./overview-shell";
import { useAdminOverview } from "./use-overview";

/** Admin dashboard summary — pulled from /users and /mentor-tuition-post. */
export function AdminOverview() {
  const { stats, loading, error, reload } = useAdminOverview();

  return (
    <OverviewContent
      title="Platform Overview"
      stats={stats}
      loading={loading}
      error={error}
      onRetry={reload}
    />
  );
}
